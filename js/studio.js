/**
 * NIBVOK Creative Studio – Client Dashboard
 * View, cut, add audio, upload, monitor
 */

document.addEventListener("DOMContentLoaded", function () {
  // This page is entirely account-scoped: every panel reads the signed-in
  // creator's balance, projects and tools. It used to render for anyone who
  // found the URL (studio.html is advertised in sitemap.xml and carries Open
  // Graph tags), so a signed-out visitor got an empty "Welcome back" shell with
  // the name slot showing a dash. dashboard.js and creator.js already send a
  // missing session to sign-in; this page now matches them.
  //
  // Declared as function statements on purpose: they HOIST above this gate, so
  // the gate can be the very first thing that runs without a TDZ error.
  function sessionToken() {
    try { return localStorage.getItem("nibvok_token") || ""; } catch (e) { return ""; }
  }
  function goToLogin() {
    const target = "../login.html";
    try { window.location.replace(target); } catch (e) { window.location.href = target; }
  }
  if (!sessionToken()) { goToLogin(); return; }

  const sidebar = document.getElementById("sidebar");
  const menuToggle = document.getElementById("menuToggle");
  const buyTokensBtn = document.getElementById("buyTokensBtn");
  const tokenBalance = document.getElementById("tokenBalance");
  const statTokens = document.getElementById("statTokens");
  const statViews = document.getElementById("statViews");
  const statEngagement = document.getElementById("statEngagement");
  // The generate panel carries its OWN balance readout. It was never wired, so the
  // one place a creator looks before spending showed a permanent em dash while the
  // header showed the real number. Both now read from the same server value.
  const aiGenBalance = document.getElementById("aiGenBalance");
  // Owner 2026-10-10: the balance is repeated on the "Buy more tokens now" box, so
  // the buy decision is made against the live number. Same server value, one writer.
  const aiGenBuyMoreBalance = document.getElementById("aiGenBuyMoreBalance");

  // No backend produces per-post views or engagement yet. A permanent em dash reads
  // as a failed load, so state plainly that the number is not tracked rather than
  // imply data is on its way.
  [statViews, statEngagement].forEach((el) => {
    if (!el) return;
    el.textContent = "Not tracked";
    el.classList.add("is-na");
    el.title = "NIBVOK does not measure this yet.";
  });
  const activityList = document.getElementById("activityList");
  const playBtn = document.getElementById("playBtn");
  const togglePlayBtn = document.getElementById("togglePlayBtn");
  const timelineBar = document.getElementById("timelineBar");
  const timelineProgress = document.getElementById("timelineProgress");
  const playhead = document.getElementById("playhead");
  const userName = document.getElementById("userName");
  const userPlan = document.getElementById("userPlan");
  const userAvatar = document.getElementById("userAvatar");
  const API_BASE = window.NIBVOK_API_BASE || window.location.origin;

  // The balance is the SERVER's number, never a local fabrication. It used to be a
  // hardcoded 247 that the UI "spent" against, so a customer saw tokens they never
  // bought and charges that never happened. 0 (shown as an em dash) until
  // /api/auth/me answers with the real account.
  let balance = 0;
  let userEmail = "";
  // The signed-in creator's name, set once by bootstrapIdentity. The banner title
  // has TWO writers (identity and the industry route), so the name lives here and
  // both compose from it — otherwise whichever ran last erased the other, which is
  // why the greeting showed a bare "Welcome back" even when signed in.
  let displayName = "";

  function showToast(message) {
    const existing = document.querySelector(".toast");
    if (existing) existing.remove();

    const toast = document.createElement("div");
    toast.className = "toast";
    toast.removeAttribute("hidden");
    toast.style.cssText = `
      position: fixed;
      bottom: 30px;
      left: 50%;
      transform: translateX(-50%);
      background: var(--text);
      color: var(--gray-bg);
      padding: 12px 24px;
      border-radius: var(--radius-sm);
      font-family: Inter, sans-serif;
      font-size: 14px;
      font-weight: 500;
      box-shadow: var(--shadow);
      z-index: 1000;
      opacity: 0;
      transition: opacity 0.3s ease;
      pointer-events: none;
      max-width: 90%;
      text-align: center;
    `;
    toast.textContent = message;
    document.body.appendChild(toast);
    requestAnimationFrame(() => { toast.style.opacity = "1"; });
    setTimeout(() => {
      toast.style.opacity = "0";
      setTimeout(() => toast.remove(), 300);
    }, 2500);
  }

  function updateTokenDisplay() {
    tokenBalance.textContent = canSpend ? balance : "—";
    if (statTokens) statTokens.textContent = canSpend ? balance : "—";
    if (aiGenBalance) aiGenBalance.textContent = canSpend ? balance : "—";
    // Owner 2026-10-10: repeat the balance on the "Buy more tokens now" box.
    if (aiGenBuyMoreBalance) aiGenBuyMoreBalance.textContent = canSpend ? balance : "—";
  }

  // True only once we hold a verified session, i.e. only when a charge would
  // actually be billed to a real account. Every spend control checks this first,
  // so an anonymous visitor can never be shown a successful purchase.
  let canSpend = false;

  // Every AI call below is account-scoped (it reads or spends a balance), so it
  // must carry the session token. Identity used to travel as `email` in the body
  // with no credential, which let any anonymous caller act on a named account
  // (fixed server-side 2026-09-18) — the header is what the server now trusts.
  function authHeaders() {
    let token = "";
    try { token = localStorage.getItem("nibvok_token") || ""; } catch (e) {}
    const h = { "Content-Type": "application/json" };
    if (token) h.Authorization = `Bearer ${token}`;
    return h;
  }

  // One writer for the banner greeting. The name wins whenever it is known; the
  // industry wording is only a fallback for a visitor whose name has not resolved
  // yet — the industry context is shown separately by #industryPill regardless.
  // One writer for the banner greeting. The name wins whenever it is known; the
  // industry wording is only a fallback for a visitor whose name has not resolved
  // yet — the industry context is shown separately by #industryPill regardless.
  //
  // Owner 2026-09-23: the greeting should read "welcome back to your CREATIVE
  // studio, <name>" (the word "creative" was missing). Both the signed-in and the
  // fallback branches carry it so the line cannot change shape when a name
  // resolves.
  function applyWelcomeTitle(industry) {
    const el = document.getElementById("welcomeTitle");
    if (!el) return;
    if (displayName) { el.textContent = `Welcome back to your creative studio, ${displayName}`; return; }
    el.textContent = industry === "beauty" ? "Welcome back to your creative studio, Beauty Creator"
      : industry === "fitness" ? "Welcome back to your creative studio, Fitness Creator"
        : "Welcome back to your creative studio";
  }

  function bootstrapIdentity() {
    let token = "";
    try { token = localStorage.getItem("nibvok_token") || ""; } catch (e) {}
    if (!token) { goToLogin(); return; }
    fetch(`${API_BASE}/api/auth/me`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => {
        // A rejected session is a signed-out visitor, not a load error: drop the
        // dead token and send them to sign-in rather than rendering a shell that
        // cannot act. Only 401/403 means "not signed in"; a 5xx stays on the page.
        if (r.status === 401 || r.status === 403) {
          try { localStorage.removeItem("nibvok_token"); } catch (e) {}
          goToLogin();
          return null;
        }
        if (!r.ok) return Promise.reject(new Error("auth"));
        return r.json();
      })
      .then((user) => {
        if (!user) return;
        userEmail = user.email || "";
        canSpend = Boolean(userEmail);
        balance = Number(user.tokens) || 0;
        const resolvedName = String(user.first_name || user.name || userEmail || "Creator").trim();
        displayName = resolvedName;
        if (userPlan) userPlan.textContent = String(user.plan || "free").toUpperCase();
        if (userName) userName.textContent = resolvedName;
        // The banner greets the signed-in creator by name. It is also the clearest
        // authentication signal on the page: an unnamed "Welcome back" means nobody
        // is signed in, which is why the redirect above runs first.
        applyWelcomeTitle();
        if (userAvatar) {
          userAvatar.textContent = resolvedName.charAt(0).toUpperCase() || "?";
        }
        updateTokenDisplay();
        loadJobs();
        // The sidebar library is account-scoped, so it loads with the identity -
        // it needs a resolved email to request the creator's own projects and
        // jobs. Function declarations hoist, so calling it here is safe.
        loadLibrary();
      })
      .catch(() => { canSpend = false; updateTokenDisplay(); });
  }

  const AUDIO_API = `${API_BASE}/api/ai/generate-audio`;
  // Audio used to be appended as a bare <div> onto the audio track, so it lived
  // only until the next redraw and no server ever knew about it. It is a real
  // project clip now, so renderTimeline can draw (and re-draw) it.
  function addAudioClip(label, url, cost) {
    const track = document.getElementById("audioTrack");
    if (!track) return;
    const el = document.createElement("div");
    el.className = "track-clip";
    el.style.background = "var(--nv-gold)";
    el.style.maxWidth = "160px";
    el.title = url ? `${label} — ${url}` : label;
    el.textContent = cost ? `${label} (-${cost})` : label;
    track.appendChild(el);
  }

  // Audio is added through the same project store as video, so the clip is
  // persisted and drawn from the server's project on every render.
  function addAudioToProject(label, url, duration) {
    return addClipToProject({
      name: label,
      url: url,
      path: url,
      duration: Number(duration) || 8,
      type: "audio",
      track: "audio",
    });
  }

  // ---------------------------------------------------------------------
  // MUSIC LIBRARY (owner 2026-09-25: "the audio library button links to video
  // and pictures. please find a library of music that users can add music to
  // their tracks... we need oldies too")
  //
  // Before this, the Audio tool-group's Library button had no catalogue: it
  // toasted "No music catalogue yet" and called showView("gallery"), dropping the
  // creator into the PHOTO/VIDEO gallery. That is the mislink the owner reported.
  //
  // The catalogue behind the search is `/api/video/music/search`, which returns
  // ONLY licences usable in a paid product (CC BY, CC0, public domain) and
  // reports an unreachable source as an error rather than as an empty list.
  // ---------------------------------------------------------------------
  let musicSource = "all";
  let musicResults = [];
  let musicPreview = null;
  // Every search gets a number, and only the newest one may render. The sources
  // differ wildly in latency (measured: Commons 0.7s, Internet Archive 7.4s), so
  // without this a slow earlier request lands AFTER a fast later one and overwrites
  // the results the creator is looking at with results for a query they moved on
  // from. Typing quickly or clicking a filter is enough to hit it.
  let musicSearchSeq = 0;

  // Owner 2026-09-25: "move music library to videos created. get rid of video
  // created. everyting below the searc box should be an overlay."
  //
  // The panel is no longer BUILT here. It is static markup at the foot of the left
  // rail, in the slot the deleted Videos Created read-out occupied. Only the heading
  // and the search field sit in the rail; the source filters, the licence note, the
  // results and Close live in the `.music-lib-pop` overlay this opens. So the rail
  // keeps one row's height whether a search returns twelve tracks or none, and
  // arriving results cannot shove the rail up and down.
  function openMusicLibrary() {
    const box = document.getElementById("musicLibBox");
    if (!box) return null;
    box.classList.add("is-open");
    return box;
  }

  // The panel's own controls are `.tool-btn`s, so the generic `.tool-btn` click
  // dispatcher further down bound them FIRST and stamped its "… isn't connected
  // yet — no tokens were used." fallback on every click. The old wiring also ran
  // LAZILY, only from the Library dispatcher branch, so until the Library button
  // was pressed once, #musicLibGo, the source filters and Close had NO working
  // handler at all - a real dead click that lied about being unbuilt. Wire them
  // here, at parse time, and skip them in the dispatcher (see the guard there).
  (function wireMusicLibrary() {
    const box = document.getElementById("musicLibBox");
    if (!box) return;
    const query = box.querySelector("#musicLibQuery");
    const go = box.querySelector("#musicLibGo");
    if (go) go.addEventListener("click", function () {
      // The results overlay (`#musicLibPop`) is `visibility: hidden` until the panel
      // carries `.is-open`, so reveal it before filling it or the results render
      // into an invisible box.
      openMusicLibrary();
      const q = (query && query.value) || "";
      if (!q.trim()) {
        // The catalogue is searched by term; an empty box used to run a no-op
        // search that replaced the list with nothing. Ask for the term instead.
        if (query) query.focus();
        showToast("Type a word to search the music library.");
        return;
      }
      runMusicSearch(q);
    });
    if (query) {
      query.addEventListener("keydown", function (e) {
        // Reveal the panel first: Enter runs a search whose results render into
        // `#musicLibPop`, which is invisible until `.is-open` is set.
        if (e.key === "Enter") { e.preventDefault(); openMusicLibrary(); runMusicSearch(this.value); }
      });
      // The search field is visible whether or not the panel is open, so a creator
      // who clicks it expects the results area to appear. Without this they could
      // type, press Enter, and watch the results render into a hidden panel.
      query.addEventListener("focus", function () { box.classList.add("is-open"); });
    }
    box.querySelectorAll("[data-music-source]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        musicSource = this.getAttribute("data-music-source");
        box.querySelectorAll("[data-music-source]").forEach(function (b) {
          b.classList.toggle("is-active", b === btn);
        });
        // An empty term is a valid request here - it lists that source's licensed
        // tracks - so unlike Search this is not guarded.
        openMusicLibrary();
        runMusicSearch(query ? query.value : "");
      });
    });
    const close = box.querySelector("#musicLibClose");
    if (close) close.addEventListener("click", closeMusicLibrary);
    // An overlay needs a keyboard way out: a pointer-only Close would strand a
    // keyboard user inside the panel.
    const pop = box.querySelector("#musicLibPop");
    if (pop) pop.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { e.preventDefault(); closeMusicLibrary(); }
    });
  })();

  function closeMusicLibrary() {
    stopMusicPreview();
    const box = document.getElementById("musicLibBox");
    if (!box) return;
    const pop = box.querySelector("#musicLibPop");
    // Move focus OUT before hiding. `visibility: hidden` takes the panel out of the
    // accessibility tree, so leaving focus inside it strands a keyboard user in a
    // region they can no longer see. Blur (not focus elsewhere) also matters here:
    // focusing the search input would re-fire its open handler and undo the close.
    if (pop && pop.contains(document.activeElement) && document.activeElement.blur) {
      document.activeElement.blur();
    }
    box.classList.remove("is-open");
  }

  function toggleMusicLibrary() {
    const box = document.getElementById("musicLibBox");
    if (!box) return;
    if (box.classList.contains("is-open")) { closeMusicLibrary(); return; }
    openMusicLibrary();
    // Search on the FIRST open only. Re-running on every open would throw away the
    // results the creator was reading when they closed the panel.
    if (musicSearchSeq === 0) runMusicSearch(box.querySelector("#musicLibQuery").value || "");
  }

  function stopMusicPreview() {
    if (musicPreview) { try { musicPreview.pause(); } catch (e) {} musicPreview = null; }
  }

  function runMusicSearch(query) {
    const list = document.getElementById("musicLibResults");
    if (!list) return;
    stopMusicPreview();
    const seq = ++musicSearchSeq;
    list.innerHTML = `<li class="music-lib-empty">Searching\u2026</li>`;
    const params = `?query=${encodeURIComponent(query || "")}&limit=12&source=${encodeURIComponent(musicSource)}`;
    videoRequest(`/api/video/music/search${params}`).then(function (r) {
      // A newer search has superseded this one; its answer is the current truth.
      if (seq !== musicSearchSeq) return;
      if (!r.ok) {
        list.innerHTML = `<li class="music-lib-empty">Music search failed: ${escapeMediaText(serverError(r))}</li>`;
        return;
      }
      musicResults = (r.data && r.data.tracks) || [];
      renderMusicResults(list, query, (r.data && r.data.errors) || {});
    });
  }

  // `errors` is rendered, not swallowed: "nothing matched" and "the source is
  // down" are different answers and the creator deserves to know which happened.
  function renderMusicResults(list, query, errors) {
    const down = Object.values(errors || {});
    const notes = down.length
      ? `<li class="music-lib-empty music-lib-warn">Some sources could not be reached: ${escapeMediaText(down.join("; "))}</li>`
      : "";
    if (!musicResults.length) {
      list.innerHTML = notes + `<li class="music-lib-empty">No tracks found${query ? ` for \u201c${escapeMediaText(query)}\u201d` : ""}.</li>`;
      return;
    }
    list.innerHTML = notes + musicResults.map(function (t, i) {
      const year = t.year ? ` \u00b7 ${t.year}` : "";
      // Owner 2026-09-29 item 7: label each track as royalty-free and show a price
      // / add option. `price` is computed SERVER-side (cost + 20% where a cost
      // applies, free for CC0/PD); the UI never invents a figure. No music-purchase
      // endpoint exists, so a purchase is labelled honestly as coming soon and
      // spending nothing - never a faked sale.
      const price = t.price || {};
      const isFree = price.is_free !== false;
      const priceClass = isFree ? "is-free" : "is-paid";
      const priceLabel = price.label || (isFree ? "Free" : "Paid");
      const buy = isFree
        ? `<button class="tool-btn music-lib-buy" type="button" disabled title="Royalty-free — nothing to buy"><i class="fas fa-circle-check"></i> Free \u2014 add below</button>`
        : `<button class="tool-btn music-lib-buy" type="button" data-music-buy="${i}"><i class="fas fa-cart-shopping"></i> Buy ${escapeMediaText(priceLabel)}</button>`;
      return `<li class="music-lib-track" data-music-index="${i}">
        <div class="music-lib-meta">
          <span class="music-lib-rf">Royalty-free</span>
          <strong>${escapeMediaText(t.title || "Untitled")}</strong>
          <span class="music-lib-by">${escapeMediaText(t.creator || "Unknown")}${year}</span>
          <span class="music-lib-lic">${escapeMediaText(t.licence_name || "")}</span>
          <span class="music-lib-price ${priceClass}">${escapeMediaText(priceLabel)}</span>
          <span class="music-lib-src">${escapeMediaText(t.source || "")}</span>
        </div>
        <div class="tool-buttons music-lib-actions">
          <button class="tool-btn" type="button" data-music-play="${i}"><i class="fas fa-play"></i> Preview</button>
          <button class="tool-btn" type="button" data-music-add="${i}"><i class="fas fa-plus"></i> Add to track</button>
          ${buy}
        </div>
      </li>`;
    }).join("");

    list.querySelectorAll("[data-music-buy]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const t = musicResults[Number(this.getAttribute("data-music-buy"))];
        if (!t) return;
        // Honest: there is no music-purchase endpoint, so this cannot complete a
        // sale. Say so and confirm nothing was spent rather than faking a receipt.
        showToast(`Purchasing music isn’t built yet \u2014 “${t.title || "track"}” is not for sale here, and no tokens were spent.`);
      });
    });

    list.querySelectorAll("[data-music-play]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const t = musicResults[Number(this.getAttribute("data-music-play"))];
        if (!t) return;
        stopMusicPreview();
        musicPreview = new Audio(t.stream_url);
        musicPreview.play().catch(function () {
          showToast("That track could not be previewed here \u2014 the file is served by " + (t.source || "the source") + ".");
        });
      });
    });
    list.querySelectorAll("[data-music-add]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const t = musicResults[Number(this.getAttribute("data-music-add"))];
        if (!t) return;
        stopMusicPreview();
        // The clip name carries the creator: these licences require attribution,
        // so the credit travels with the track into the timeline rather than
        // living only in this panel.
        const credit = t.creator && t.creator !== "Unknown" ? `${t.title} \u2014 ${t.creator}` : t.title;
        addAudioToProject(credit, t.stream_url, t.duration_seconds || 0).then(function (clip) {
          if (clip) {
            // Owner 2026-10-04: "when selection is selection, the library shall
            // disappear." Adding a track IS the selection, so the panel closes and
            // the rail returns to its normal height instead of staying open.
            closeMusicLibrary();
            showToast(`Added \u201c${t.title}\u201d to your audio track. Credit: ${t.creator || "Unknown"} (${t.licence_name || ""}).`);
          }
        });
      });
    });
  }

  // The quote→confirm→charge flow must not use window.confirm: it blocks the
  // browser (and headless Chrome entirely). An inline confirm is built here with
  // the app's existing classes, since the CSS belongs to another agent.
  function inlineConfirm(message, onConfirm) {
    const host = document.querySelector(".editing-tools");
    if (!host) { showToast(message); return; }
    const old = document.getElementById("audioConfirmBox");
    if (old) old.remove();
    const box = document.createElement("div");
    box.id = "audioConfirmBox";
    box.className = "tool-group";
    box.innerHTML = `
      <p class="text-overlay-note">${escapeMediaText(message)}</p>
      <div class="tool-buttons">
        <button class="tool-btn" type="button" id="audioConfirmGo"><i class="fas fa-check"></i> Confirm</button>
        <button class="tool-btn" type="button" id="audioConfirmCancel"><i class="fas fa-xmark"></i> Cancel</button>
      </div>`;
    host.appendChild(box);
    box.scrollIntoView({ behavior: "smooth", block: "center" });
    const close = () => box.remove();
    box.querySelector("#audioConfirmGo").addEventListener("click", () => { close(); onConfirm(); });
    box.querySelector("#audioConfirmCancel").addEventListener("click", () => { close(); showToast("Cancelled — no tokens were spent."); });
  }

  // Inline prompt, replacing window.prompt (which also blocks headless Chrome).
  function inlineScriptPrompt(intro, label, onSubmit) {
    const host = document.querySelector(".editing-tools");
    if (!host) { showToast(`${intro} Type your script and try again.`); return; }
    const old = document.getElementById("audioScriptBox");
    if (old) old.remove();
    const box = document.createElement("div");
    box.id = "audioScriptBox";
    box.className = "tool-group";
    box.innerHTML = `
      <p class="text-overlay-note">${escapeMediaText(intro)}</p>
      <div class="text-overlay-controls">
        <input id="audioScriptInput" type="text" maxlength="600" placeholder="Script for the AI voice">
        <button class="tool-btn" type="button" id="audioScriptGo"><i class="fas fa-robot"></i> ${escapeMediaText(label)}</button>
      </div>`;
    host.appendChild(box);
    const input = box.querySelector("#audioScriptInput");
    const fire = () => {
      const text = (input.value || "").trim();
      if (!text) { showToast("Type the script first."); input.focus(); return; }
      box.remove();
      onSubmit(text);
    };
    box.querySelector("#audioScriptGo").addEventListener("click", fire);
    input.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); fire(); } });
    input.focus();
    box.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  // The ONLY audio producer we actually have: ElevenLabs TTS Turbo via
  // POST /api/ai/generate-audio. Quote first (confirmed:false is free), then ask
  // the user inline, then charge. No claim of success without a real response.
  function generateVoiceover(text, label) {
    const script = (text || "").trim();
    if (!script) return;
    if (!canSpend) { showToast("Sign in to generate AI audio."); return; }
    fetch(AUDIO_API, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify({ audio_model: "tts_turbo", text: script, confirmed: false, email: userEmail }),
    })
      .then((r) => r.json().then((d) => ({ ok: r.ok, d })))
      .then(({ ok, d }) => {
        const quote = d.pricing || {};
        if (!ok || !quote.tokens_needed) {
          showToast(d.detail || d.error || "AI audio is unavailable right now.");
          return;
        }
        inlineConfirm(`${label}: ${quote.tokens_needed} token(s) (${quote.cost}). Generate now?`, () => {
          fetch(AUDIO_API, {
            method: "POST",
            headers: authHeaders(),
            body: JSON.stringify({ audio_model: "tts_turbo", text: script, confirmed: true, email: userEmail }),
          })
            .then((r) => r.json().then((d2) => ({ ok: r.ok, d: d2 })))
            .then(({ ok: ok2, d: d2 }) => {
              if (!ok2 || !d2.success) {
                const why = d2.detail || d2.error || "Audio generation failed";
                showToast(`${typeof why === "string" ? why : "Audio generation failed"} — no tokens were spent.`);
                return;
              }
              balance = d2.tokens_available != null
                ? Number(d2.tokens_available)
                : Math.max(0, balance - (d2.tokens_spent || 0));
              updateTokenDisplay();
              addAudioClip(label, d2.audio_url || "", d2.tokens_spent || 0);
              addAudioToProject(`${label} — ${script.slice(0, 24)}`, d2.audio_url || "", 8);
              addActivity("Audio added", `${label} · -${d2.tokens_spent || 0} tokens`, "negative");
              showToast(`${label} ready — ${d2.tokens_spent || 0} token(s) spent.`);
            });
        });
      })
      .catch(() => showToast("AI audio request failed — no tokens were spent."));
  }

  const audioFileInput = document.getElementById("audioFileInput");
  if (audioFileInput) {
    audioFileInput.addEventListener("change", function () {
      const file = this.files && this.files[0];
      this.value = "";
      if (!file) return;
      const form = new FormData();
      form.append("file", file);
      showToast(`Uploading ${file.name}…`);
      const uploadHeaders = {};
      try {
        const t = localStorage.getItem("nibvok_token") || "";
        if (t) uploadHeaders.Authorization = `Bearer ${t}`;
      } catch (e) {}
      fetch(`${API_BASE}/api/upload/file`, { method: "POST", headers: uploadHeaders, body: form })
        .then((r) => r.json().then((d) => ({ ok: r.ok, d })))
        .then(({ ok, d }) => {
          if (!ok || !d.success) { showToast(d.detail || d.error || "Upload failed."); return; }
          addAudioClip(file.name, d.filepath || "", 0);
          addAudioToProject(`Audio — ${file.name}`, d.filepath || "", 8);
          addActivity("Audio action", `Uploaded ${file.name}`, "");
          const served = /^(https?:|\/|media|assets)/.test(d.filepath || "");
          showToast(`Uploaded ${file.name} (${Math.round((d.filesize || 0) / 1024)} KB)${served ? "" : " — kept on the server; this host does not serve uploaded audio as a playable URL."}`);
        })
        .catch(() => showToast("Upload failed — please try again."));
    });
  }

  function addActivity(action, details, type) {
    if (!activityList) return;
    const iconMap = {
      "Video generated": "fa-video",
      "Video published": "fa-rocket",
      "Audio added": "fa-music",
      "Audio action": "fa-music",
      "Published": "fa-share-alt",
      "Tokens purchased": "fa-coins",
      "Edit action": "fa-cut",
      "AI Tool used": "fa-robot",
    };
    const icon = iconMap[action] || "fa-clock";
    const item = document.createElement("div");
    item.className = "activity-item";
    item.innerHTML = `
      <div class="activity-icon"><i class="fas ${icon}"></i></div>
      <div>
        <p><strong>${action}</strong> — ${details}</p>
        <span>Just now</span>
      </div>
      <span class="activity-tokens ${type || ""}">${details}</span>
    `;
    activityList.insertBefore(item, activityList.firstChild);
    while (activityList.children.length > 10) {
      activityList.removeChild(activityList.lastChild);
    }
  }

  menuToggle.addEventListener("click", function () {
    sidebar.classList.toggle("open");
  });

  document.addEventListener("click", function (e) {
    if (window.innerWidth <= 768) {
      if (!sidebar.contains(e.target) && e.target !== menuToggle && !menuToggle.contains(e.target)) {
        sidebar.classList.remove("open");
      }
    }
  });

  function showView(view) {
    // A falsy view is not a screen. Guarding here keeps an event that bubbles from
    // a row with no data-view (see the sidebar loop) from clearing every highlight
    // and landing on the "isn’t wired yet" branch.
    if (!view) return;
    const dashboardView = document.getElementById("dashboardView");
    const galleryTab = document.getElementById("galleryTab");

    // Sidebar entries carrying data-href are separate screens (Analytics, Schedule,
    // Audience, Profile). Without this they fell through to the "isn't wired yet"
    // toast and dead-ended — the exact screens the illustrated book tells readers to open.
    const target = document.querySelector(`#sidebarNav li[data-view="${view}"][data-href]`);
    if (target) {
      window.location.href = target.dataset.href;
      return;
    }
    document.getElementById("sidebarNav").querySelectorAll("li").forEach((li) => {
      li.classList.toggle("active", li.dataset.view === view || (view === "studio" && li.dataset.view === "studio"));
    });
    document.querySelectorAll(".mobile-tab").forEach((tab) => {
      tab.classList.toggle("active", tab.dataset.view === view);
    });
    // Owner 2026-10-10 (19:19Z): the breadcrumb was removed from the page, so every
    // #crumbActive write goes through setCrumb(), which NO-OPS when the node is absent
    // (a view switch must never throw on a page that no longer carries the breadcrumb).
    const setCrumb = (label) => {
      const el = document.getElementById("crumbActive");
      if (el) el.textContent = label;
    };
    if (view === "gallery") {
      dashboardView.hidden = true;
      galleryTab.hidden = false;
      setCrumb("Gallery");
      loadStudioGallery();
      return;
    }
    dashboardView.hidden = false;
    galleryTab.hidden = true;
    if (view === "studio") {
      setCrumb("Studio");
      document.getElementById("studioSection").scrollIntoView({ behavior: "smooth" });
    } else if (view === "dashboard") {
      setCrumb("Dashboard");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (view === "settings") {
      setCrumb("Settings");
      showToast("Settings isn’t wired yet.");
    } else if (view === "library-video-gallery" || view === "library-photo-gallery") {
      // Owner 2026-09-29: "video gallery and photo gallery should be a link in
      // sidebar toward the top." These jump straight to the gallery SECTIONS on
      // the studio view (distinct from the separate Gallery view), so they scroll
      // rather than swap the dashboard out.
      const isVideo = view === "library-video-gallery";
      const section = document.getElementById(
        isVideo ? "videoLibrarySection" : "photoLibrarySection"
      );
      setCrumb(isVideo ? "Video gallery" : "Photo gallery");
      if (section) section.scrollIntoView({ behavior: "smooth", block: "start" });
    } else if (LIBRARY_VIEWS.has(view)) {
      // Owner 2026-09-29 item 4: the My Library rows (Drafts / Videos created /
      // Projects / Images / Audio) must NOT dead-end on the "isn’t wired yet" toast.
      // Their real view is the library panel, which initLibraryNav opens and fills
      // from the creator's own projects and jobs. Reaching here only happens via the
      // generic nav loop, so just render the panel (the item's own click handler does
      // the same thing and runs first).
      const folder = LIBRARY_FOLDER_FOR_VIEW[view];
      if (folder) renderLibraryPanel(folder);
    } else {
      const label = document.querySelector(`#sidebarNav li[data-view="${view}"] span`);
      showToast(`${label ? label.textContent : view} isn’t wired yet.`);
    }
  }

  // The library nav items and the panel they open (see renderLibraryPanel). Listing
  // them here is what lets showView recognise them instead of toasting them dead.
  const LIBRARY_VIEWS = new Set([
    "library-drafts", "library-videos", "library-projects", "library-images", "library-audio",
  ]);
  const LIBRARY_FOLDER_FOR_VIEW = {
    "library-drafts": "drafts",
    "library-videos": "videos",
    "library-projects": "projects",
    "library-images": "images",
    "library-audio": "audio",
  };

  document.querySelectorAll(".mobile-tab").forEach((tab) => {
    tab.addEventListener("click", () => showView(tab.dataset.view));
  });

  document.querySelectorAll(".gallery-link").forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      showView(link.dataset.view || "gallery");
    });
  });

  // Owner 2026-09-23: "page needs back to studio button." The gallery hides the whole
  // studio view, so this returns to it. `showView("studio")` also sets the sidebar
  // highlight and the breadcrumb, which a bare unhide would leave stale.
  const galleryBackBtn = document.getElementById("galleryBackBtn");
  if (galleryBackBtn) {
    galleryBackBtn.addEventListener("click", () => {
      showView("studio");
      const section = document.getElementById("studioSection");
      if (section) section.scrollIntoView({ behavior: "smooth" });
    });
  }

  // Only rows that actually name a view get the generic handler. `#libraryPanel
  // Item` is a direct child <li> with NO data-view: it used to receive this
  // listener too, so clicking a row INSIDE the library panel bubbled up to it and
  // called showView(undefined) — which marked the clicked row active (the blue
  // "all the videos light up blue" report) and dead-ended on the wrong branch.
  document.getElementById("sidebarNav").querySelectorAll("li[data-view]").forEach((item) => {
    item.addEventListener("click", () => {
      sidebar.classList.remove("open");
      showView(item.dataset.view);
    });
  });

  buyTokensBtn.addEventListener("click", function () {
    document.querySelector(".token-packages").scrollIntoView({ behavior: "smooth" });
  });

  // Owner 2026-09-23 (03:52): the four chips in the generator row became ONE box,
  // "Buy more tokens now", whose link "will scroll to the section token below".
  // It is a plain button, not a `.btn-package`, so the pricing handler further down
  // (which redirects every `.btn-package` to the storefront) cannot hijack it.
  const aiGenBuyMore = document.getElementById("aiGenBuyMore");
  if (aiGenBuyMore) {
    aiGenBuyMore.addEventListener("click", function () {
      const packs = document.getElementById("tokenPackages");
      if (packs) packs.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  // A token pack is bought by paying for it, not by incrementing a local variable.
  // This used to mint tokens in the page and announce a purchase that never
  // happened. The real, live-priced storefront is the honest destination.
  document.querySelectorAll(".btn-package").forEach((btn) => {
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      if (this.classList.contains("outline") || this.dataset.contact === "1") {
        showToast("Contact sales for custom token packages.");
        return;
      }
      window.location.href = "pricing-dashboard.html";
    });
  });

  // ---------------------------------------------------------------
  // REAL PROJECT + TIMELINE
  // ---------------------------------------------------------------
  // Everything here is backed by /api/video (a real project store with real
  // ffmpeg operations). It used to be decoration: the tracks held hardcoded
  // clips named "Intro"/"Main Content", and Split/Trim/Delete/Undo were stubs
  // that told the user the feature was not connected. Nothing is faked below -
  // each action calls the server and reports what the server actually said.
  const VIDEO_API = `${API_BASE}/api/video`;
  const videoTrack = document.getElementById("videoTrack");
  const imageTrack = document.getElementById("imageTrack");
  const previewVideo = document.getElementById("previewVideo");
  // Owner 2026-09-29 item 1: the centred play circle must not overlay playing media.
  // The overlay is shown ONLY when the preview holds no media; #previewLoading is the
  // honest placeholder while a video is between `src`-set and first paint.
  const previewOverlay = document.getElementById("previewOverlay");
  const previewLoading = document.getElementById("previewLoading");
  // Owner 2026-10-04: the two video-screen actions. Disabled until a real clip with a
  // src is loaded, so neither can fire on an empty stage.
  const addToTimelineBtn = document.getElementById("addToTimelineBtn");
  const sendToPreviewBtn = document.getElementById("sendToPreviewBtn");
  const saveDraftBtn = document.getElementById("saveDraftBtn");
  const exportBtn = document.getElementById("exportBtn");
  const exportLink = document.getElementById("exportLink");

  let currentProject = null;
  let selectedClipId = "";
  let playheadPercent = 0;
  let timelineZoom = 1;
  // Timeline playback sequence (owner 2026-10-04). Rebuilt from the project's video
  // clips on every render, so playback always follows what the lanes show.
  let videoSequence = [];
  let previewIndex = 0;
  let sequenceTotal = 0;
  // Timeline cursor (owner 2026-10-04): a movable playhead. `cursorSeconds` is its
  // single source of truth; `playheadPercent` mirrors it for the preview scrub bar.
  let cursorSeconds = 0;
  let cursorIntervals = [];
  // Palette that keeps every clip on a lane visually distinct. The lane's own colour
  // is the base; each clip gets a different entry so two clips never read as one bar.
  const CLIP_COLORS = ["#1E5BFF", "#22C55E", "#F5A524", "#8B5CF6", "#EC4899", "#14B8A6", "#EF4444", "#0EA5E9"];

  // Which clip owns a given second on the timeline. Returned from the SEQUENCE
  // intervals, which are laid out exactly as the lane draws them.
  function clipAtSeconds(t) {
    for (let i = 0; i < cursorIntervals.length; i++) {
      const it = cursorIntervals[i];
      if (t >= it.start - 1e-6 && t < it.start + it.dur - 1e-6) return it;
    }
    return null;
  }

  function clipColorFor(clip, indexInLane) {
    return CLIP_COLORS[((indexInLane % CLIP_COLORS.length) + CLIP_COLORS.length) % CLIP_COLORS.length];
  }

  function videoRequest(path, options) {
    const opts = options || {};
    const init = { method: opts.method || "GET", headers: authHeaders() };
    if (opts.body) init.body = JSON.stringify(opts.body);
    return fetch(`${API_BASE}${path}`, init)
      .then((r) => r.json().then((d) => ({ ok: r.ok, status: r.status, data: d })))
      .catch(() => ({ ok: false, status: 0, data: { detail: "Network error" } }));
  }

  function serverError(result) {
    const detail = result && result.data ? result.data.detail : "";
    if (typeof detail === "string") return detail;
    if (detail && detail.error) return detail.error;
    return (result && result.data && result.data.error) || "Request failed";
  }

  function projectClips() {
    return (currentProject && currentProject.clips) || [];
  }

  function clipsFor(trackName) {
    const clips = projectClips();
    if (trackName === "audio") return clips.filter((c) => c.track === "audio");
    if (trackName === "image") return clips.filter((c) => c.type === "image");
    if (trackName === "text") return clips.filter((c) => c.type === "text" || c.track === "text");
    // Video is everything that is not audio, an image, or a text overlay.
    return clips.filter((c) => c.track !== "audio" && c.type !== "image" && c.type !== "text");
  }

  function projectDuration() {
    return projectClips().reduce((sum, c) => sum + (Number(c.duration) || 0), 0);
  }

  function fmtTime(seconds) {
    const total = Math.max(0, Math.round(Number(seconds) || 0));
    const m = String(Math.floor(total / 60)).padStart(2, "0");
    const s = String(total % 60).padStart(2, "0");
    return `${m}:${s}`;
  }

  // ---- Shared timeline scale ------------------------------------------------
  // Owner 2026-09-20: "display timeline slider bars... add a timeline above the
  // bars with | marks... the | marks on the timeline bars should match the
  // timeline above".
  //
  // ONE scale drives the ruler and all four lanes. Clips and `|` marks are both
  // positioned in px from the same value, and every row shares the same label
  // column, so a mark under the Video lane sits at the same x as the ruler
  // tick above it by construction. Before this, the clip width was computed and
  // then never applied to the element, so the bars had no length at all.
  //
  // The label column width is NOT hardcoded here. It is declared once in
  // studio.css as `--tl-label-col` and read back below, because the same number
  // also sizes the lanes in px: two copies would drift and slide the ruler out
  // of line with the bars beneath it.
  const TL_PX_PER_SEC = 6;   // the DEFAULT seconds->px rate; a short project stretches
  const TL_MIN_CLIP_PX = 8;  // a zero-length clip still shows a grab handle
  const TL_LABEL_GAP_PX = 6; // the CSS grid gap between the label column and the lane

  // Read the label-column width from the stylesheet rather than repeating it.
  // Falls back to the same 150px the CSS declares, so an early call (before the
  // stylesheet is applied) still produces the correct geometry.
  function labelColPx() {
    const panel = document.querySelector(".project-timeline");
    if (!panel) return 150;
    const raw = getComputedStyle(panel).getPropertyValue("--tl-label-col");
    const parsed = parseFloat(raw);
    return isNaN(parsed) || parsed <= 0 ? 150 : parsed;
  }

  // How long the ruler reads BEFORE any media exists, in seconds.
  //
  // Owner 2026-09-22: "i dont see timelines on the timeline bars and i need to
  // see moveable bars on the timeline bars as a default, when the user's video
  // pop into video screen the bars will adjust accordingly." An empty timeline used
  // to draw nothing at all, so the whole section read as an empty box.
  //
  // This is a SCALE for the eye, not a claim about the project: the ruler is marked
  // `is-default` while it is standing in, the empty-lane message says so in words,
  // and the instant a real duration exists the ruler is redrawn from the real
  // number. That is what keeps it honest - the earlier hardcoded 00:00-03:00 labels
  // were removed precisely because they advertised a length the project did not have.
  const DEFAULT_TL_SECONDS = 10;

  function timelineTotal() {
    // Once a sequence exists the project's length is the SUM of its video shots,
    // not the length of whichever one clip happens to be loaded.
    if (videoSequence.length) return sequenceTotal;
    const fromVideo = (previewVideo && Number(previewVideo.duration)) || 0;
    return fromVideo || projectDuration() || 0;
  }

  // ------------------------------------------------------------------
  // TIMELINE PLAYBACK SEQUENCE
  // (owner 2026-10-04: "with the 2 videos on the same timeline, the video should
  // play both videos")
  //
  // The preview element holds ONE file, so pressing play used to play just the
  // clip on screen and stop at its end - even with several shots on the timeline.
  // The rendered export already concatenates them; this gives the PREVIEW the same
  // behaviour: the shots are played in timeline order, back to back, and the
  // playhead tracks the whole project. One clip is simply a sequence of one, and
  // behaves exactly as before.
  //
  // The order is the same end-to-end layout the lanes are DRAWN with (layoutLane),
  // so the sequence can never disagree with the timeline. A shot whose bytes the
  // browser cannot fetch (a text overlay with no served render) is skipped rather
  // than left as a dead gap.
  //
  // At a shot boundary the preview hard-cuts to the next file. That is a preview
  // convenience, not the finished cut: cross-fades and other transitions belong to
  // the server-side export, which is what the customer actually downloads.
  const SEQ_MIN_TAIL = 0.4;

  function buildSequence() {
    // Same end-to-end layout the lanes are DRAWN with, so a shot the creator moved
    // keeps its place in playback instead of being repacked to the front.
    const laid = layoutLane(clipsFor("video").filter((c) => clipUrl(c)));
    videoSequence = laid.map((item) => ({
      id: item.clip.id,
      name: item.clip.name || item.clip.type || "clip",
      url: clipUrl(item.clip),
      dur: item.dur,
      start: item.start,
    }));
    sequenceTotal = laid.reduce((m, it) => Math.max(m, it.start + it.dur), 0);
    return videoSequence;
  }

  function sequenceIndexAt(t) {
    let idx = 0;
    for (let i = 0; i < videoSequence.length; i++) {
      if (videoSequence[i].start <= t + 1e-6) idx = i; else break;
    }
    return idx;
  }

  function sequenceFor(url) {
    const clean = String(url || "").split("?")[0];
    if (!clean) return null;
    return videoSequence.find((s) => String(s.url).split("?")[0] === clean) || null;
  }

  function isPreviewInSequence() {
    return Boolean(sequenceFor(previewVideo && previewVideo.getAttribute("src")));
  }

  function previewSequenceTime() {
    const entry = videoSequence[previewIndex];
    const local = previewVideo ? (previewVideo.currentTime || 0) : 0;
    return entry ? entry.start + local : local;
  }

  // Load a sequence shot into the single <video>, seeking to `localSeconds` once the
  // new source has metadata (setting currentTime before then is ignored by the engine).
  function loadSequenceEntry(index, localSeconds) {
    const entry = videoSequence[index];
    if (!entry || !previewVideo) return;
    previewIndex = index;
    previewVideo.setAttribute("src", entry.url);
    try { previewVideo.load(); } catch (e) {}
    const seek = function () {
      previewVideo.removeEventListener("loadedmetadata", seek);
      try { previewVideo.currentTime = Math.max(0, localSeconds || 0); } catch (e) {}
    };
    previewVideo.addEventListener("loadedmetadata", seek);
  }

  function playFromPlayhead() {
    if (videoSequence.length <= 1 || !isPreviewInSequence()) {
      previewVideo.play().catch(() => showToast("This browser blocked playback."));
      return;
    }
    let target = previewSequenceTime();
    // Pressing play at (or past) the end of the timeline replays from the start.
    if (target >= sequenceTotal - SEQ_MIN_TAIL) target = 0;
    const idx = sequenceIndexAt(target);
    const entry = videoSequence[idx];
    if (idx !== previewIndex || !previewVideo.getAttribute("src")) {
      loadSequenceEntry(idx, target - entry.start);
    } else {
      try { previewVideo.currentTime = target - entry.start; } catch (e) {}
    }
    previewVideo.play().catch(() => showToast("This browser blocked playback."));
  }

  // P1 — LABELED TIMELINE PREVIEW (owner 2026-10-11, Kimu model). One explicit
  // action that plays the WHOLE composed sequence from the top. It is NOT a second
  // playback path: it drives the existing `loadSequenceEntry`/`videoSequence` engine,
  // so preview and export can never disagree about the layout (P4).
  function previewTimeline() {
    buildSequence(); // redraw-safe: the sequence the lanes were just built from
    if (!videoSequence.length) {
      showToast("Nothing to preview yet — add a clip to the timeline first.");
      return;
    }
    if (!isPreviewInSequence()) {
      // The timeline is not the thing on screen: load the first shot into the ONE
      // video element, exactly as a clip click would, then play it through.
      const first = videoSequence[0];
      loadPreviewMedia(first.url, clipKind(first) === "image" ? "image" : "video");
      setCursorSeconds(0);
      previewVideo.play().catch(() => showToast("This browser blocked playback."));
      return;
    }
    // Start the whole-sequence preview from the TOP — this is the difference from
    // pressing play on the current clip. On `ended`, advanceSequence() already rolls
    // shot-to-shot (owner 2026-10-04), so the whole timeline plays back-to-back.
    setCursorSeconds(0);
    loadSequenceEntry(0, 0);
    previewVideo.play().catch(() => showToast("This browser blocked playback."));
  }

  function advanceSequence() {
    if (previewIndex + 1 >= videoSequence.length) return false;
    loadSequenceEntry(previewIndex + 1, 0);
    previewVideo.play().catch(() => {});
    return true;
  }

  // ------------------------------------------------------------------
  // TIMELINE CURSOR (owner 2026-10-04: "we need a moveable cursor... the user have
  // the option to click play at the timeline... the cursor should be distinct in
  // color")
  //
  // The cursor is the project playhead. Its time is `cursorSeconds`; the x is that
  // time on the shared scale (plus the label column, since the cursor lives inside
  // `.timeline-inner`, not inside a lane). It can be dragged (the handle at the top)
  // or dropped by clicking a lane, and "Play from cursor" resumes playback there.
  // ------------------------------------------------------------------
  // Contiguous spans of the arrow-cursor: one per sequence shot, PLUS a final span
  // for the tail after the last shot, so the cursor can always reach the end.
  function buildCursorIntervals() {
    const total = timelineTotal();
    const spans = [];
    const vids = clipsFor("video");
    let cursor = 0;
    vids.forEach((c, i) => {
      const dur = Math.max(0, Number(c.duration) || 0);
      spans.push({ start: cursor, dur: dur, clip: c, color: clipColorFor(c, i), index: i });
      cursor += dur;
    });
    if (spans.length) {
      const tail = Math.max(0, total - cursor);
      if (tail > 1e-6) spans.push({ start: cursor, dur: tail, color: "#F5A524", clip: null, index: -1 });
      // The tail may round to nothing; the last span must still cover the end so a
      // click at the very end lands on something rather than being swallowed.
      spans[spans.length - 1].dur = Math.max(spans[spans.length - 1].dur, 0.001);
    }
    cursorIntervals = spans;
    return spans;
  }

  function currentColorClip() {
    const total = timelineTotal();
    if (!total) return null;
    const t = Math.max(0, Math.min(cursorSeconds, total - 0.001));
    return clipAtSeconds(t);
  }

  // Recolour the needle from the clip under the cursor (or amber in a gap / before
  // any clip), so the cursor's colour tells the creator which lane's media it is over.
  function syncTimelineCursor() {
    const cursorEl = document.getElementById("timelineCursor");
    if (!cursorEl) return;
    const total = timelineTotal();
    if (!total) { cursorEl.style.display = "none"; return; }
    cursorEl.style.display = "";
    const active = currentColorClip();
    const color = (active && active.clip) ? active.color : "#F5A524";
    cursorEl.style.setProperty("--cursor-color", color);
    cursorEl.classList.toggle("is-lane-color", Boolean(active && active.clip));
    cursorEl.title = (active && active.clip)
      ? `Playhead · ${active.clip.name || "clip"}`
      : "Playhead";
    positionTimelineCursor();
  }

  function positionTimelineCursor() {
    const cursorEl = document.getElementById("timelineCursor");
    if (!cursorEl) return;
    const total = timelineTotal();
    if (!total) return;
    const scale = timelineScalePx();
    const x = labelColPx() + (cursorSeconds / total) * scale;
    cursorEl.style.left = x.toFixed(1) + "px";
  }

  function setCursorSeconds(t) {
    const total = timelineTotal();
    cursorSeconds = total ? Math.max(0, Math.min(total, t)) : 0;
    // Mirror onto the preview scrub bar so the two playheads stay in step.
    setPlayheadPercent(total ? (cursorSeconds / total) * 100 : 0);
    positionTimelineCursor();
    syncTimelineCursor();
  }

  function placeCursorFromPointer(clientX) {
    const inner = document.getElementById("timelineInner");
    if (!inner) return;
    const total = timelineTotal();
    const scale = timelineScalePx();
    if (!total || !scale) return;
    const rect = inner.getBoundingClientRect();
    const xRel = clientX - rect.left;
    setCursorSeconds(((xRel - labelColPx()) / scale) * total);
  }

  // Seek the preview to a whole-timeline second: load the owning shot and drop into it.
  function seekToSequenceTime(t) {
    const total = timelineTotal();
    const ts = Math.max(0, Math.min(total, t));
    if (videoSequence.length > 1) {
      const idx = sequenceIndexAt(ts);
      const entry = videoSequence[idx];
      const local = Math.max(0, Math.min(entry.dur, ts - entry.start));
      if (idx !== previewIndex || !previewVideo.getAttribute("src")) loadSequenceEntry(idx, local);
      else if (previewVideo.duration) { try { previewVideo.currentTime = local; } catch (e) {} }
    } else if (hasVideo() && previewVideo.duration) {
      try { previewVideo.currentTime = (videoSequence.length === 1 && videoSequence[0].start === 0) ? ts : ts; } catch (e) {}
    }
  }

  function playFromCursor() {
    const total = timelineTotal();
    if (!hasVideo()) { showToast("Load a clip on the video screen first."); return; }
    if (total && cursorSeconds >= total - 0.05) cursorSeconds = 0;
    if (videoSequence.length > 1) {
      seekToSequenceTime(cursorSeconds);
      previewVideo.play().catch(() => showToast("This browser blocked playback."));
      return;
    }
    if (previewVideo.duration) {
      try { previewVideo.currentTime = Math.min(cursorSeconds, previewVideo.duration); } catch (e) {}
    }
    previewVideo.play().catch(() => showToast("This browser blocked playback."));
  }

  function initTimelineCursor() {
    const cursorEl = document.getElementById("timelineCursor");
    const inner = document.getElementById("timelineInner");
    if (!inner) return;
    // Drag the full-height needle to scrub.
    if (cursorEl) {
      cursorEl.addEventListener("pointerdown", function (ev) {
        if (ev.button !== 0) return;
        ev.preventDefault();
        ev.stopPropagation();
        cursorEl.classList.add("is-dragging");
        const onMove = (e) => placeCursorFromPointer(e.clientX);
        const onUp = () => {
          document.removeEventListener("pointermove", onMove);
          document.removeEventListener("pointerup", onUp);
          cursorEl.classList.remove("is-dragging");
          seekToSequenceTime(cursorSeconds);
        };
        document.addEventListener("pointermove", onMove);
        document.addEventListener("pointerup", onUp);
      });
    }
    // Click or drag on a lane moves the cursor. The marks overlay under the cursor is
    // pointer-events:none and the empty lanes are pointer-events:none, so this fires
    // for a click on empty lane as well as beside a clip; a clip's own drag guards
    // its gesture and suppresses the trailing click.
    inner.addEventListener("pointerdown", function (ev) {
      if (ev.button !== 0) return;
      if (ev.target.closest(".track-clip")) return;
      placeCursorFromPointer(ev.clientX);
      const onMove = (e) => placeCursorFromPointer(e.clientX);
      const onUp = () => {
        document.removeEventListener("pointermove", onMove);
        document.removeEventListener("pointerup", onUp);
        seekToSequenceTime(cursorSeconds);
      };
      document.addEventListener("pointermove", onMove);
      document.addEventListener("pointerup", onUp);
    });
    const playBtnEl = document.getElementById("playFromCursorBtn");
    if (playBtnEl) playBtnEl.addEventListener("click", function (e) { e.stopPropagation(); playFromCursor(); });
  }

  // The scroll viewport, not a lane: once `.timeline-inner` is widened a lane's own
  // width grows with it, so measuring a lane would feed its own output back in.
  // The label column + grid gap come from the CSS-held value, because the scale
  // applies to the TRACK area only; including them would make every render
  // slightly overflow.
  function timelineViewportPx() {
    const sc = document.querySelector(".timeline-scroll");
    const w = sc ? sc.clientWidth : 0;
    return Math.max(200, (w > 0 ? w : 666) - (labelColPx() + TL_LABEL_GAP_PX));
  }

  // The scale fills the row for a short project (no dead space on the right) and
  // switches to a fixed seconds-rate once the content is longer than the row, at
  // which point the timeline scrolls. Zoom multiplies whichever rate won.
  function timelineScalePx() {
    const total = timelineTotal();
    const viewport = timelineViewportPx();
    if (!total) return viewport * timelineZoom;
    const pxPerSec = Math.max(TL_PX_PER_SEC, viewport / total);
    return total * pxPerSec * timelineZoom;
  }

  // Pad the ruler to a readable step so labels never collide.
  function niceTimeStep(raw) {
    const steps = [1, 2, 5, 10, 15, 30, 60, 120, 300, 600];
    for (let i = 0; i < steps.length; i++) if (raw <= steps[i]) return steps[i];
    return Math.ceil(raw / 600) * 600;
  }

  // Where each clip starts. A clip that carries a real `start_time` uses it; one
  // that does not is laid out end-to-end after its predecessor, which is a
  // derived position, not an invented one.
  function layoutLane(clips) {
    let cursor = 0;
    return clips.map((clip) => {
      const dur = Math.max(0, Number(clip.duration) || 0);
      const explicit = Number(clip.start_time);
      const start = (isFinite(explicit) && explicit > 0) ? explicit : cursor;
      cursor = start + dur;
      return { clip: clip, start: start, dur: dur };
    });
  }

  // Per-lane ruler marks (owner 2026-09-23: "this is why the timelines must have ruler
  // marks like the time").
  //
  // The lane gets the SAME scale as the ruler above it - both are drawn from the one
  // `total`/`scale` pair - so the marks a creator reads while dragging a clip's end line
  // up with the time labels above. Without a scale inside the lane, trimming to "about
  // 3s" is a guess; with it, the mark at 3s is the place to drop the handle.
  function renderLaneTicks(laneId, total, scale) {
    const el = document.getElementById(laneId);
    if (!el) return;
    // Layered OVER the span/mark divs renderTimelineMarks already wrote, so the two
    // functions stay independent: ticks are decoration, the span is data.
    if (!total || !scale) return;
    const step = niceTimeStep(total / Math.max(2, Math.floor(scale / 70)));
    const minorStep = (scale / total) >= TL_MINOR_MIN_PX * TL_MINOR_PER_SECOND
      ? 1 / TL_MINOR_PER_SECOND
      : 0;
    let html = "";
    if (minorStep) {
      const count = Math.round(total / minorStep);
      for (let i = 0; i <= count; i++) {
        const t = i * minorStep;
        if (Math.abs(t - Math.round(t)) < 1e-6) continue;
        html += `<div class="lane-tick is-minor" style="left:${((t / total) * scale).toFixed(1)}px"></div>`;
      }
    }
    for (let t = 0; t <= total + 1e-6; t += step) {
      html += `<div class="lane-tick" style="left:${((t / total) * scale).toFixed(1)}px"></div>`;
    }
    el.insertAdjacentHTML("beforeend", html);
  }

  function renderTimelineMarks(laneId, laid, total, scale) {
    const el = document.getElementById(laneId);
    if (!el) return;
    if (!total) { el.innerHTML = ""; return; }
    el.innerHTML = laid.map((item) => {
      const a = (item.start / total) * scale;
      const b = ((item.start + item.dur) / total) * scale;
      const span = Math.max(0, b - a);
      return `<div class="lane-span" style="left:${a.toFixed(1)}px;width:${span.toFixed(1)}px"></div>`
        + `<div class="lane-mark" style="left:${a.toFixed(1)}px"></div>`
        + `<div class="lane-mark" style="left:${b.toFixed(1)}px"></div>`;
    }).join("");
    // After the marks, so every lane carries its own scale (owner 2026-09-23).
    renderLaneTicks(laneId, total, scale);
  }

  // ------------------------------------------------------------------
  // P2 — FILMSTRIP THUMBNAILS (owner 2026-10-11, Kimu model: "see every change
  // instantly ... no waiting, no rendering").
  //
  // Each video/image clip shows a REAL frame on its lane instead of a bare span.
  // Frames are grabbed CLIENT-SIDE to a canvas (the pattern the poster grab above
  // already uses) — there is NO server render, so nothing is charged and nothing is
  // added to the export. A clip whose bytes cannot be decoded yields NOTHING and the
  // lane falls back to the plain span: we never paint a fake frame.
  // ------------------------------------------------------------------
  const clipThumbCache = new Map();   // url -> dataURL ("" = tried and failed)
  const clipThumbPending = new Set(); // url -> grab in flight

  function escapeAttr(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, (c) => (
      { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]
    ));
  }

  // Which URL (if any) can stand for a clip's frame, and how to obtain it.
  function thumbSourceFor(clip) {
    if (!clip) return "";
    const kind = clipKind(clip);
    if (kind === "video" || kind === "image") return clipUrl(clip);
    return "";
  }
  function thumbModeFor(clip) {
    // An image IS its own frame (use the URL directly); a video needs a canvas grab.
    return clipKind(clip) === "image" ? "direct" : "grab";
  }

  // Grab one frame from a video URL onto a canvas and return a small JPEG data URL.
  // Resolves to "" on ANY failure (decode error, tainted canvas, timeout) so the
  // caller can honesty-skip rather than show a blank tile.
  function grabFrameDataUrl(url, atSeconds) {
    return new Promise((resolve) => {
      const v = document.createElement("video");
      v.muted = true;
      v.playsInline = true;
      v.preload = "metadata";
      let settled = false;
      const finish = (val) => {
        if (settled) return;
        settled = true;
        try { v.removeAttribute("src"); v.load(); } catch (e) {}
        resolve(val || "");
      };
      const timer = setTimeout(() => finish(""), 6000);
      v.addEventListener("error", () => { clearTimeout(timer); finish(""); });
      v.addEventListener("loadedmetadata", () => {
        const d = v.duration || 0;
        const t = Math.max(0, Math.min(atSeconds || 0.05, (d > 0.1 ? d - 0.05 : 0.05)));
        try { v.currentTime = t; } catch (e) { clearTimeout(timer); finish(""); }
      });
      v.addEventListener("seeked", () => {
        clearTimeout(timer);
        try {
          const w = v.videoWidth, h = v.videoHeight;
          if (!w || !h) return finish("");
          const tw = 160;
          const th = Math.max(1, Math.round((tw * h) / w));
          const c = document.createElement("canvas");
          c.width = tw; c.height = th;
          c.getContext("2d").drawImage(v, 0, 0, tw, th);
          finish(c.toDataURL("image/jpeg", 0.6));
        } catch (e) {
          finish(""); // canvas tainted by cross-origin bytes: no thumb, no lie
        }
      });
      v.setAttribute("src", url);
      try { v.load(); } catch (e) { clearTimeout(timer); finish(""); }
    });
  }

  function applyThumbToSpan(span, dataUrl) {
    if (!span || !dataUrl) return;
    span.style.backgroundImage = `url("${dataUrl}")`;
    span.classList.add("has-thumb");
  }

  function paintThumbsForUrl(url) {
    const dataUrl = clipThumbCache.get(url);
    if (!dataUrl) return;
    document.querySelectorAll("[data-thumb-url]").forEach((el) => {
      if (el.getAttribute("data-thumb-url") === url) applyThumbToSpan(el, dataUrl);
    });
  }

  // Kick off / apply thumbnails for every clip bar currently drawn. Cheap on repeat:
  // only URLs not already cached or in flight do any work.
  function ensureLaneThumbnails() {
    document.querySelectorAll("[data-thumb-url]").forEach((el) => {
      const url = el.getAttribute("data-thumb-url");
      if (!url) return;
      if (clipThumbCache.has(url)) { applyThumbToSpan(el, clipThumbCache.get(url)); return; }
      if (clipThumbPending.has(url)) return;
      if (el.getAttribute("data-thumb-mode") === "direct") {
        clipThumbCache.set(url, url);
        applyThumbToSpan(el, url);
        return;
      }
      clipThumbPending.add(url);
      grabFrameDataUrl(url, 0.05).then((dataUrl) => {
        clipThumbPending.delete(url);
        clipThumbCache.set(url, dataUrl || "");
        paintThumbsForUrl(url);
      });
    });
  }

  // Owner 2026-09-23: "the timelines need 10 hash marks between each second."
  //
  // Ten subdivisions per second is a real tenth-of-a-second scale, so it is only drawn
  // when there is room for it. At ~2px apart the marks merge into a grey smear that says
  // LESS than no marks at all, so below the threshold the ruler stays whole-second. That
  // threshold is what lets a long, zoomed-out project still read as clean second marks.
  const TL_MINOR_PER_SECOND = 10;
  const TL_MINOR_MIN_PX = 4;

  function renderTimelineRuler(total, scale) {
    const el = document.getElementById("timelineRuler");
    if (!el) return;
    if (!scale) { el.innerHTML = ""; el.classList.remove("is-default"); return; }
    // With no duration yet, draw the ruler at the default scale so the timeline is
    // visible and readable from the first paint. `is-default` is what marks it as a
    // stand-in rather than this project's length.
    const shown = total || DEFAULT_TL_SECONDS;
    el.classList.toggle("is-default", !total);
    const minorStep = (scale / shown) >= TL_MINOR_MIN_PX * TL_MINOR_PER_SECOND
      ? 1 / TL_MINOR_PER_SECOND
      : 0;
    const step = niceTimeStep(shown / Math.max(2, Math.floor(scale / 70)));
    let html = "";

    // Subdivisions first, so the second marks paint over them rather than under.
    // Indexed, not accumulated (`t += 0.1` drifts): the tenths are placed at exact
    // fractions of the scale, so a minor mark can never creep off its second.
    if (minorStep) {
      const count = Math.round(shown / minorStep);
      for (let i = 0; i <= count; i++) {
        const t = i * minorStep;
        // A tenth that lands exactly on a second IS that second's mark; drawing it
        // here too would stack two ticks at one x.
        if (Math.abs(t - Math.round(t)) < 1e-6) continue;
        html += `<div class="ruler-tick is-minor" style="left:${((t / shown) * scale).toFixed(1)}px"></div>`;
      }
    }

    for (let t = 0; t <= shown + 1e-6; t += step) {
      const x = (t / shown) * scale;
      html += `<div class="ruler-tick" style="left:${x.toFixed(1)}px"></div>`
        + `<span class="ruler-label" style="left:${x.toFixed(1)}px">${fmtTime(t)}</span>`;
    }
    el.innerHTML = html;
  }

  // Where each lane's `|` mark overlay lives. Hoisted to one constant because the
  // drag below redraws a single lane's marks mid-gesture, and a second hand-written
  // copy of these ids is how a lane silently stops updating.
  const LANE_MARK_IDS = {
    video: "videoLaneRuler", audio: "audioLaneRuler",
    image: "imageLaneRuler", text: "textLaneRuler",
  };

  //: Lane name -> the element holding that lane's own time readout.
  const LANE_TIME_IDS = {
    video: "videoLaneTime", audio: "audioLaneTime",
    image: "imageLaneTime", text: "textLaneTime",
  };

  // Set when a drag moved a bar, so the click that ends the gesture does not ALSO
  // run the select/preview handler.
  let suppressClipClick = false;

  //: Below this many pixels the gesture is treated as a click (a selection), not a
  //: move. Without a threshold every click would rewrite start_time and push an
  //: undo step, so plain selection would spam the undo history.
  const DRAG_THRESHOLD_PX = 3;

  // Seconds with one decimal - the precision needed to dial an overlap in by hand.
  // fmtTime rounds to whole seconds, which is too coarse to align audio to a beat.
  function fmtTimePrecise(seconds) {
    const value = Math.max(0, Number(seconds) || 0);
    const m = Math.floor(value / 60);
    const s = value - m * 60;
    return `${m}:${String(s.toFixed(1)).padStart(4, "0")}`;
  }

  // Write a moved clip's new start time into the LOCAL project after the server has
  // confirmed it. `renderTimeline()` draws from `currentProject`, so a move that
  // only hits the server leaves the bar (and the lane's time readout) showing the
  // OLD position until the page is reloaded. Both `clips` and its `timeline` mirror
  // are updated, because the server keeps them in step and a stale twin here is how
  // the two lists drift.
  function applyLocalClipStart(clipId, startSeconds) {
    if (!currentProject) return;
    const lists = [currentProject.clips, currentProject.timeline];
    lists.forEach((list) => {
      (list || []).forEach((clip) => {
        if (String(clip.id) === String(clipId)) clip.start_time = startSeconds;
      });
    });
  }

  // The resize counterpart of applyLocalClipStart. `sourceDuration` is the media's
  // real length as the server knows it; recording it locally is what lets the NEXT
  // drag be clamped against the true ceiling rather than the now-shorter bar (which
  // would make every trim permanent after the first).
  function applyLocalClipDuration(clipId, duration, sourceDuration) {
    if (!currentProject) return;
    const lists = [currentProject.clips, currentProject.timeline];
    lists.forEach((list) => {
      (list || []).forEach((clip) => {
        if (String(clip.id) !== String(clipId)) return;
        clip.duration = duration;
        if (isFinite(sourceDuration) && sourceDuration > 0) clip.source_duration = sourceDuration;
        const start = Number(clip.start_time) || 0;
        clip.end_time = start + duration;
      });
    });
  }

  // Make a timeline bar movable by dragging it along the shared scale.
  //
  // This is the behaviour behind "the timeline bars must be moveable so users can
  // edit the video properly" and "so if audio is supposed to overlap the video, the
  // user will be able to dial in the time" (owner 2026-09-22).
  //
  // The conversion is a plain proportion of the SAME scale the bar was drawn with:
  //   left = start / total * scale   =>   start = left / scale * total
  // so pixels map back to seconds exactly, and the value shown while dragging is the
  // value that gets stored. The write happens once, on release - not per frame - so a
  // drag does not hammer the project store or fill the undo history.
  function enableClipDrag(clipEl) {
    clipEl.addEventListener("pointerdown", function (ev) {
      if (!currentProject || ev.button !== 0) return;
      const total = timelineTotal();
      const scale = timelineScalePx();
      if (!total || !scale) { showToast("Add a clip with a duration before moving bars."); return; }

      const clipId = this.getAttribute("data-clip") || "";
      const lane = this.getAttribute("data-track") || "video";
      const startSeconds = Number(this.getAttribute("data-start")) || 0;
      const duration = Number(this.getAttribute("data-duration")) || 0;
      const laneEl = this.parentElement;
      const secPerPx = total / scale;
      const startX = ev.clientX;
      const node = this;
      let moved = false;
      let nextStart = startSeconds;

      // A badge above the bar shows the exact position while dragging, so a value
      // can be dialled in rather than eyeballed. Cleaned up on release.
      let badge = null;
      const clearBadge = () => { if (badge && badge.parentNode) badge.parentNode.removeChild(badge); badge = null; };

      const onMove = (e) => {
        const dx = e.clientX - startX;
        if (Math.abs(dx) >= DRAG_THRESHOLD_PX) moved = true;
        if (!moved) return;
        // Clamp to the timeline: a bar may not start before 0. It may start late
        // enough to overlap a later clip, which is the point of the feature.
        nextStart = Math.max(0, startSeconds + dx * secPerPx);
        node.style.left = `${(nextStart / total * scale).toFixed(1)}px`;
        if (!badge) {
          badge = document.createElement("div");
          badge.className = "clip-drag-badge";
          if (laneEl) laneEl.appendChild(badge);
        }
        badge.textContent = fmtTimePrecise(nextStart);
        badge.style.left = `${(nextStart / total * scale).toFixed(1)}px`;
        // Update this lane's readout live so the number under the lane name tracks
        // the bar during the gesture.
        const timeEl = document.getElementById(LANE_TIME_IDS[lane]);
        if (timeEl) timeEl.textContent = `starts ${fmtTimePrecise(nextStart)}`;
        ev.preventDefault && ev.preventDefault();
      };

      const onUp = () => {
        document.removeEventListener("pointermove", onMove);
        document.removeEventListener("pointerup", onUp);
        clearBadge();
        node.classList.remove("is-dragging");
        if (!moved) return;   // a click, not a move - the click handler owns it

        suppressClipClick = true;
        const target = Math.max(0, Number(nextStart.toFixed(2)));
        videoRequest("/api/video/move", {
          method: "POST",
          body: { project_id: currentProject.id, clip_id: clipId, start_time: target },
        }).then((r) => {
          if (!r.ok) {
            // Report the server's own reason and put the bar back where it was -
            // leaving it drawn at a position that was never stored would show a
            // timeline the project does not have.
            showToast(serverError(r));
            renderTimeline();
            return;
          }
          // Update the LOCAL project before redrawing. renderTimeline() draws from
          // `currentProject`, so without this the server has the new position but
          // the bar snaps back to where it started and the lane readout still says
          // the old time until the page is reloaded - measured on 2026-09-22: the
          // server returned start_time 1.84 while the audio lane still read
          // "starts 00:00". Use the value the SERVER echoed, not the one computed
          // here, so what is drawn is what was actually stored.
          const stored = Number(r.data && r.data.start_time);
          const settled = isFinite(stored) ? stored : target;
          applyLocalClipStart(clipId, settled);
          selectedClipId = clipId;
          renderTimeline();
          showToast(`Moved ${lane} clip to ${fmtTimePrecise(settled)}.`);
        }).catch(() => { renderTimeline(); });
      };

      node.classList.add("is-dragging");
      document.addEventListener("pointermove", onMove);
      document.addEventListener("pointerup", onUp);
    });
  }

  // Make a timeline bar's END draggable: grab the coloured edge and the bar gets
  // shorter - or longer again (owner 2026-09-23: "a user must have the ability to trim
  // a timeline by clicking the end of a timeline and be able to trim the timeline").
  //
  // This is the REVERSIBLE trim. It posts to /api/video/resize, which changes how long
  // the bar occupies WITHOUT re-encoding the media, so a bar can be dragged smaller and
  // then back out. (The Trim button is the destructive one: it cuts the file.)
  //
  // The gesture converts pixels to seconds with the SAME proportion the bar was drawn
  // with, so the value under the pointer is the value stored:
  //   duration = durationAtGrab + dx / scale * total
  function enableClipResize(clipEl) {
    const handle = clipEl.querySelector(".clip-trim-end");
    if (!handle) return;
    handle.addEventListener("pointerdown", function (ev) {
      if (!currentProject || ev.button !== 0) return;
      // The move-drag listens on the BAR, and this handle is a child of it. Without
      // stopping the event here the same gesture would MOVE the clip while resizing it.
      ev.stopPropagation();
      ev.preventDefault();

      const total = timelineTotal();
      const scale = timelineScalePx();
      if (!total || !scale) { showToast("Add a clip with a duration before trimming bars."); return; }

      const clipId = clipEl.getAttribute("data-clip") || "";
      const lane = clipEl.getAttribute("data-track") || "video";
      const startDur = Number(clipEl.getAttribute("data-duration")) || 0;
      const startX = ev.clientX;
      const secPerPx = total / scale;
      const node = clipEl;
      const laneEl = clipEl.parentElement;
      const startSec = Number(clipEl.getAttribute("data-start")) || 0;
      const MIN_DUR = 0.5;
      let settled = startDur;
      let moved = false;

      let badge = null;
      const clearBadge = () => { if (badge && badge.parentNode) badge.parentNode.removeChild(badge); badge = null; };

      // The longest this bar may grow. `source_duration` is the media's real length
      // once the server has seen one resize; before that the current duration is the
      // best known value. Growing past the real length would draw a bar longer than
      // the footage behind it.
      const clipRow = projectClips().find((c) => String(c.id) === String(clipId));
      const ceiling = Number((clipRow && clipRow.source_duration) || startDur) || startDur;

      const onMove = (e) => {
        const dx = e.clientX - startX;
        if (Math.abs(dx) >= DRAG_THRESHOLD_PX) moved = true;
        if (!moved) return;
        settled = Math.max(MIN_DUR, Math.min(ceiling, startDur + dx * secPerPx));
        node.style.width = `${Math.max(TL_MIN_CLIP_PX, (settled / total) * scale).toFixed(1)}px`;
        const secsEl = node.querySelector(".clip-seconds");
        if (secsEl) secsEl.textContent = `${settled.toFixed(1)}s`;
        if (!badge) {
          badge = document.createElement("div");
          badge.className = "clip-drag-badge";
          if (laneEl) laneEl.appendChild(badge);
        }
        badge.textContent = fmtTimePrecise(settled);
        badge.style.left = `${(((startSec + settled) / total) * scale).toFixed(1)}px`;
        // The lane readout tracks the end being dragged, so the number under the lane
        // name is the time the edge is sitting at.
        const timeEl = document.getElementById(LANE_TIME_IDS[lane]);
        if (timeEl) timeEl.textContent = `ends ${fmtTimePrecise(startSec + settled)}`;
        e.preventDefault();
      };

      const onUp = () => {
        document.removeEventListener("pointermove", onMove);
        document.removeEventListener("pointerup", onUp);
        clearBadge();
        node.classList.remove("is-dragging");
        if (!moved) return;   // a click on the edge, not a trim
        // A resize ends with a click event. Without this the select/load handler would
        // also run, swapping the preview because the user resized a bar.
        suppressClipClick = true;
        const target = Number(settled.toFixed(2));
        videoRequest("/api/video/resize", {
          method: "POST",
          body: { project_id: currentProject.id, clip_id: clipId, duration: target },
        }).then((r) => {
          if (!r.ok) {
            // Show the server's own reason and redraw from the stored project: leaving
            // the bar at a length that was never saved would show a timeline the
            // project does not have.
            showToast(serverError(r));
            renderTimeline();
            return;
          }
          // Use the value the SERVER echoed, and update the LOCAL project before
          // redrawing, so what is drawn is what was actually stored.
          const stored = Number(r.data && r.data.duration);
          const finalDur = isFinite(stored) ? stored : target;
          applyLocalClipDuration(clipId, finalDur, Number(r.data && r.data.source_duration));
          selectedClipId = clipId;
          renderTimeline();
          showToast(`Trimmed clip to ${fmtTimePrecise(finalDur)}.`);
        }).catch(() => { renderTimeline(); });
      };

      node.classList.add("is-dragging");
      document.addEventListener("pointermove", onMove);
      document.addEventListener("pointerup", onUp);
    });
  }

  // Every lane's own time readout (owner 2026-09-22: "add a corresponding time
  // on all 5 timelines"). Five readouts: the ruler (the scale) plus the four
  // media lanes.
  //
  // What the number MEANS is where the lane's content sits, so it is derived from
  // the same laid-out positions that draw the bars. Showing each clip's start
  // would be noise on a lane with several clips, so the lane reads as:
  //   * empty            -> 0:00 (it contributes nothing to the timeline)
  //   * one clip         -> "starts 0:04", i.e. where it sits (the dial-in value
  //                         that matters for making audio overlap video)
  //   * several clips    -> "0:00-0:12", the span the lane occupies
  // A range is the honest summary: it cannot imply a single start for a lane that
  // has more than one.
  function renderLaneTimes() {
    const total = timelineTotal();
    const spansFor = (name) => {
      const laid = layoutLane(clipsFor(name));
      if (!laid.length) return null;
      const start = Math.min(...laid.map((i) => i.start));
      const end = Math.max(...laid.map((i) => i.start + i.dur));
      return { start: start, end: end, count: laid.length };
    };
    const setText = (id, text) => {
      const el = document.getElementById(id);
      if (el) el.textContent = text;
    };

    // The ruler lane reports the timeline's total length - that is the scale's
    // value, and it is what the other four are measured against.
    setText("timeLaneTime", total ? fmtTimePrecise(total) : "0:00");

    const ids = LANE_TIME_IDS;
    Object.keys(ids).forEach((name) => {
      const span = spansFor(name);
      if (!span) { setText(ids[name], "0:00"); return; }
      // fmtTimePrecise, not fmtTime: this readout is the value a creator dials an
      // overlap in with, so it must match what was stored. Measured 2026-09-22: a
      // clip stored at 3.68s displayed as "00:04" under whole-second rounding while
      // the drag badge read 3.7 - two numbers for one position, on the one surface
      // whose whole purpose is aligning two clips precisely.
      if (span.count === 1) { setText(ids[name], `starts ${fmtTimePrecise(span.start)}`); return; }
      setText(ids[name], `${fmtTimePrecise(span.start)}-${fmtTimePrecise(span.end)}`);
    });
  }

  // Rebuild the timeline from the server's project. No client-side clip list.
  function renderTimeline() {
    // Rebuild the playback sequence FIRST: timelineTotal() reads it, and the lanes and
    // the player must agree on the same shots in the same order.
    buildSequence();
    if (previewIndex >= videoSequence.length) previewIndex = 0;
    const onScreenClip = sequenceFor(previewVideo && previewVideo.getAttribute("src"));
    if (onScreenClip) previewIndex = videoSequence.indexOf(onScreenClip);
    const rows = { video: videoTrack, audio: document.getElementById("audioTrack"), image: imageTrack, text: document.getElementById("textTrack") };
    const markIds = LANE_MARK_IDS;
    const total = timelineTotal();
    const scale = timelineScalePx();

    const inner = document.getElementById("timelineInner");
    if (inner) inner.style.width = `calc(${labelColPx()}px + ${Math.round(scale)}px)`;
    const scroller = document.querySelector(".timeline-scroll");
    if (scroller) scroller.classList.toggle("is-scrollable", scale > timelineViewportPx() + 1);

    Object.keys(rows).forEach((name) => {
      const row = rows[name];
      if (!row) return;
      const laid = layoutLane(clipsFor(name));
      if (!laid.length) {
        // An empty lane still paints its own coloured outline, so all four bars are
        // visible from the first paint instead of the section reading as an empty
        // box (owner 2026-09-22). Deliberately NOT a `.track-clip`: it stands for no
        // media, so it must not be draggable and must not be counted as a clip.
        row.innerHTML = '<div class="lane-empty" aria-hidden="true"></div>';
        renderTimelineMarks(markIds[name], laid, total, scale);
        return;
      }
      row.innerHTML = laid.map((item, idx) => {
        const clip = item.clip;
        const selected = String(clip.id) === String(selectedClipId) ? " selected" : "";
        const label = clip.name || clip.type || "clip";
        const safe = String(label).replace(/[<>&"]/g, "");
        // Owner 2026-10-04: each video clip on a timeline gets its OWN colour, so two
        // shots read as two bars rather than one continuous one. Text, image and audio
        // clips keep the lane colour (each lane is already distinct by itself).
        const clipColor = name === "video" ? clipColorFor(clip, idx) : "";
        const left = total ? (item.start / total) * scale : 0;
        // With no duration there is no scale, so a clip is drawn at a grab-handle
        // width rather than stretched across the row (which would claim it spans
        // the whole project).
        const w = total ? Math.max(TL_MIN_CLIP_PX, (item.dur / total) * scale) : TL_MIN_CLIP_PX;
        const secs = `${item.dur}s`;
        // P2: a real frame may stand for this clip on the timeline (client-grabbed,
        // no server render). The URL/params ride on the bar; the bytes are applied by
        // ensureLaneThumbnails after paint. Empty when the clip has no loadable media.
        const thumbUrl = thumbSourceFor(clip);
        const thumbAttrs = thumbUrl
          ? ` data-thumb-url="${escapeAttr(thumbUrl)}" data-thumb-mode="${thumbModeFor(clip)}"`
          : "";
        // data-track + data-draggable are what make the bar MOVABLE (owner
        // 2026-09-22). Exposed as a data attribute rather than the HTML5
        // `draggable` attribute on purpose: native drag-and-drop hijacks the
        // gesture and fights the pointer events the drag uses, and it is
        // unusable on touch.
        return `<div class="track-clip${selected}" data-clip="${clip.id}" data-track="${name}"`
          + ` data-duration="${item.dur}" data-start="${item.start}" data-draggable="true"${thumbAttrs}`
          + ` style="left:${left.toFixed(1)}px;width:${w.toFixed(1)}px${clipColor ? `;--clip:${clipColor}` : ""}"`
          + ` title="${safe} · ${secs} · starts ${fmtTime(item.start)} · drag to move, or drag the right edge to trim">${safe}<span class="clip-seconds">${secs}</span>`
          // Owner 2026-09-23: "a user must have the ability to trim a timeline by
          // clicking the end of a timeline". The visible coloured edge is the affordance;
          // enableClipResize() binds the gesture. A text clip is skipped: its bar is a
          // burned-in render with no meaningful timeline length yet.
          + (clip.type === "text" ? "" : `<span class="clip-trim-end" role="separator" aria-label="Drag to trim the end of this clip"></span>`)
          + `</div>`;
      }).join("");
      renderTimelineMarks(markIds[name], laid, total, scale);
    });

    renderTimelineRuler(total, scale);
    // Every lane's own time readout, in the lane's own colour (owner 2026-09-22).
    renderLaneTimes();
    // P2: now that every lane's spans exist, fill them with real frames (cached; no
    // server render). Idempotent — a redraw re-applies cached thumbnails instantly.
    ensureLaneThumbnails();

    const empty = document.getElementById("timelineEmpty");
    if (empty) empty.hidden = projectClips().length > 0;

    const meta = document.getElementById("timelineMeta");
    if (meta) {
      meta.textContent = currentProject
        ? `Project ${currentProject.name || currentProject.id} · ${projectClips().length} clip(s) · ${fmtTime(projectDuration())}${selectedClipId ? ` · selected ${selectedClipId}` : ""}`
        : "";
    }

    // The project's duration may have just changed, so the preview ruler is
    // refreshed from it here rather than left at whatever it showed before.
    updateTimelineTimeLabels();
    // The render control's availability tracks the project's clips, not the viewer.
    syncExportButton();
    // The cursor's colour spans mirror the shots just drawn, and its position is
    // re-clamped to the new total.
    buildCursorIntervals();
    syncTimelineCursor();

    document.querySelectorAll(".track-clip").forEach((clip) => {
      // Movable bars: the gesture is bound here, next to the click handler, so a
      // redrawn clip always has BOTH (renderTimeline replaces the innerHTML, so
      // listeners are re-bound on every render - binding one and not the other is
      // how a bar becomes selectable but not movable).
      enableClipDrag(clip);
      // The end-handle trim. Bound next to the move-drag for the same reason: a
      // redrawn bar must carry BOTH gestures, and binding one without the other is
      // how an edge becomes draggable-looking but inert.
      enableClipResize(clip);
      clip.addEventListener("click", function () {
        // A drag ends with a click event. Without this guard, dropping a bar
        // would ALSO run the select handler, so the creator's drag would be
        // followed by a toast about loading a clip they only meant to move.
        if (suppressClipClick) { suppressClipClick = false; return; }
        selectedClipId = this.getAttribute("data-clip") || "";        // Selecting a clip must also SHOW it. This handler used to only set the
        // selected flag and redraw, so clicking a timeline clip never put anything
        // on the video screen — the second half of "clips do not load".
        const chosen = projectClips().find((c) => String(c.id) === String(selectedClipId));
        renderTimeline();
        if (!chosen) { showToast(`Selected clip ${selectedClipId} — use Split, Trim or Delete.`); return; }
        const kind = clipKind(chosen);
        if (kind === "audio") {
          showToast(`Selected audio clip “${chosen.name || chosen.id}” — audio plays with the project, it has no video screen.`);
          return;
        }
        const shown = loadPreviewMedia(clipUrl(chosen), kind);
        if (shown) {
          showToast(`Loaded “${chosen.name || chosen.id}” into the preview — use Split, Trim or Delete.`);
        } else {
          // Do NOT leave the previously loaded clip on screen while a different
          // clip is selected — that would show the wrong footage as if it were
          // the selection. Clear the preview and say why.
          showPreviewStill("");
          showToast(chosen.type === "text"
            ? `Selected text overlay “${chosen.name || chosen.id}” — its rendered clip is not served to the browser.`
            : `Selected “${chosen.name || chosen.id}”, but its file lives outside the served media directory, so it cannot play here.`);
        }
      });
    });
  }

  // ---- Back / Forward (owner 2026-09-25: "the bottom of the video screen shall
  // be 2 revert buttons") ------------------------------------------------------
  // These step the project's EDIT HISTORY. Keep them distinct from Rewind/Forward,
  // which move the playhead: the two pairs sit next to each other, so a shared
  // meaning would be genuinely ambiguous.
  let historyState = { can_undo: false, can_redo: false };

  function syncHistoryButtons() {
    const back = document.getElementById("historyBackBtn");
    const fwd = document.getElementById("historyFwdBtn");
    if (back) back.disabled = !historyState.can_undo;
    if (fwd) fwd.disabled = !historyState.can_redo;
  }

  // The server owns whether a step is available; the buttons report it rather
  // than guessing. A button that looks usable but has nothing to do is worse
  // than one that is plainly disabled.
  function refreshHistoryState() {
    const id = currentProject && currentProject.id;
    if (!id) {
      historyState = { can_undo: false, can_redo: false };
      syncHistoryButtons();
      return Promise.resolve(historyState);
    }
    return videoRequest(`/api/video/history/${id}`)
      .then((r) => {
        if (r.ok) {
          historyState = {
            can_undo: !!(r.data && r.data.can_undo),
            can_redo: !!(r.data && r.data.can_redo),
          };
        }
        syncHistoryButtons();
        return historyState;
      })
      .catch(() => {
        syncHistoryButtons();
        return historyState;
      });
  }

  function stepHistory(direction) {
    if (!currentProject) {
      showToast("Open a project first — there is no edit history yet.");
      return;
    }
    const path = direction === "back" ? "/api/video/undo" : "/api/video/redo";
    videoRequest(path, { method: "POST", body: { project_id: currentProject.id } })
      .then((r) => {
        if (!r.ok) {
          showToast(`${direction === "back" ? "Back" : "Forward"} failed: ${serverError(r)}`);
          // Re-sync: a step can fail precisely because the history moved under
          // us, and a stale button is what would keep failing.
          refreshHistoryState();
          return;
        }
        loadProject(currentProject.id).then(() => {
          showToast(r.data.message || (direction === "back" ? "Stepped back." : "Stepped forward."));
        });
      });
  }

  function applyProject(project) {
    currentProject = project || null;
    if (!currentProject || !projectClips().some((c) => String(c.id) === String(selectedClipId))) {
      selectedClipId = "";
    }
    renderTimeline();
    // The score badge describes the CURRENT project, so it is refreshed whenever the
    // project changes rather than left showing the previous video's number.
    if (typeof refreshScore === "function") refreshScore();
    // The step counts change with every edit, so they are re-read here: this is
    // the one funnel every project load passes through.
    if (typeof refreshHistoryState === "function") refreshHistoryState();
    if (typeof renderPreviewPanelClips === "function") renderPreviewPanelClips();
  }

  function loadProject(projectId) {
    return videoRequest(`/api/video/project/${projectId}`).then((r) => {
      if (r.ok && r.data.project) {
        applyProject(r.data.project);
        return r.data.project;
      }
      return null;
    });
  }

  // A project must exist before any edit can be applied to one.
  function ensureProject() {
    if (currentProject) return Promise.resolve(currentProject);
    return videoRequest("/api/video/project", { method: "POST", body: { name: "Studio project" } })
      .then((r) => {
        if (r.ok && r.data.project) {
          applyProject(r.data.project);
          loadProjects();
          return r.data.project;
        }
        showToast(serverError(r));
        return null;
      });
  }

  function loadProjects(showAll) {
    const grid = document.getElementById("projectGrid");
    if (!grid) return;
    videoRequest("/api/video/projects").then((r) => {
      const projects = (r.data && r.data.projects) || [];
      // The Videos Created read-out was deleted on 2026-09-25 ("get rid of video
      // created"), so there is no count tile left to fill - the grid below IS the
      // list that count was derived from.
      // Owner 2026-09-29 item 2: the sidebar search filters this same real list.
      lastProjects = projects;
      const filtered = filterProjects(projects);
      if (!projects.length) {
        grid.innerHTML = "<p class='timeline-empty'>No projects yet — Generate a video to start one.</p>";
        return;
      }
      if (!filtered.length) {
        grid.innerHTML = `<p class='timeline-empty'>No projects match “${escapeMediaText(projectFilter)}”.</p>`;
        return;
      }
      // Six by default (the grid is a summary); every project when the caller
      // asked for all of them, which is what View All Projects now does.
      const visible = showAll ? filtered : filtered.slice(0, 6);
      grid.innerHTML = visible.map((p) => `
        <article class="project-card" data-open="${p.id}">
          <div class="project-thumbnail"><i class="fas fa-film"></i></div>
          <div class="project-info">
            <h4>${String(p.name || p.id).replace(/[<>&"]/g, "")}</h4>
            <p>${p.clips} clip(s) · ${fmtTime(p.duration)}</p>
            <span class="project-status ${p.clips ? "completed" : "draft"}">${p.clips ? "Has clips" : "Empty"}</span>
            <button class="project-rename-btn" type="button" data-rename="${p.id}"><i class="fas fa-pen"></i> Rename</button>
          </div>
        </article>`).join("");
      // Owner 2026-09-29 item 5: rename a generated video. The rename button opens the
      // SAME name popup every video uses (openNameOverlay), and saving PATCHes the real
      // project record, so the new name survives a reload.
      grid.querySelectorAll("[data-rename]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          const id = btn.getAttribute("data-rename");
          const p = (lastProjects || []).find((x) => String(x.id) === String(id));
          openProjectRename(id, p ? p.name : "");
        });
      });
      grid.querySelectorAll("[data-open]").forEach((card) => {
        card.addEventListener("click", (e) => {
          // Clicking the rename button must not also open the project.
          if (e.target.closest(".project-rename-btn")) return;
          loadProject(card.getAttribute("data-open")).then(() => {
            showView("studio");
            showToast("Project opened.");
          });
        });
      });
    });
  }

  // Owner 2026-09-29 item 2: the sidebar search box filters the REAL projects list
  // (the same array the grid is drawn from). Case-insensitive substring on the name.
  let projectFilter = "";
  let lastProjects = [];

  function filterProjects(projects) {
    const q = projectFilter.trim().toLowerCase();
    if (!q) return projects;
    return projects.filter((p) => String(p.name || p.id || "").toLowerCase().includes(q));
  }

  function addClipToProject(clip) {
    return ensureProject().then((project) => {
      if (!project) return null;
      return videoRequest("/api/video/clip", {
        method: "POST",
        body: {
          project_id: project.id,
          name: clip.name,
          path: clip.url || clip.path || "",
          duration: clip.duration || 5,
          type: clip.type || "video",
          track: clip.track || (clip.type === "audio" ? "audio" : "video"),
        },
      }).then((r) => {
        if (!r.ok) { showToast(serverError(r)); return null; }
        return loadProject(project.id).then(() => r.data.clip);
      });
    });
  }

  // Split/Trim/Delete/Undo against the real project. These were stubs that said
  // the feature was not connected; now they call the endpoint and report the
  // server's own answer, including failures.
  function requireSelectedClip(action) {
    if (!currentProject) { showToast(`${action} needs an open project — add stock media or generate a video first.`); return null; }
    if (!selectedClipId) { showToast(`${action} needs a clip selected — click a clip on the timeline first.`); return null; }
    return selectedClipId;
  }

  function splitSelectedClip() {
    const clipId = requireSelectedClip("Split");
    if (!clipId) return;
    const clip = projectClips().find((c) => String(c.id) === String(clipId));
    const duration = Number(clip && clip.duration) || 0;
    if (!duration) { showToast("That clip has no duration to split."); return; }
    const at = Math.max(0.1, Math.min(duration - 0.1, (playheadPercent / 100) * duration));
    videoRequest("/api/video/split", { method: "POST", body: { project_id: currentProject.id, clip_id: clipId, timestamp: at } })
      .then((r) => {
        if (!r.ok) { showToast(`Split failed: ${serverError(r)}`); return; }
        loadProject(currentProject.id);
        showToast(`Split at ${at.toFixed(1)}s — 2 clips now on the timeline.`);
      });
  }

  function trimSelectedClip() {
    const clipId = requireSelectedClip("Trim");
    if (!clipId) return;
    if (playheadPercent <= 0) {
      showToast("Trim keeps the clip up to the playhead — move the playhead or the slider first.");
      return;
    }
    const clip = projectClips().find((c) => String(c.id) === String(clipId));
    const duration = Number(clip && clip.duration) || 0;
    if (!duration) { showToast("That clip has no duration to trim."); return; }
    const at = Math.max(0.1, Math.min(duration, (playheadPercent / 100) * duration));
    videoRequest("/api/video/trim", { method: "POST", body: { project_id: currentProject.id, clip_id: clipId, start_time: 0, end_time: at } })
      .then((r) => {
        if (!r.ok) { showToast(`Trim failed: ${serverError(r)}`); return; }
        loadProject(currentProject.id);
        showToast(`Trimmed to ${at.toFixed(1)}s.`);
      });
  }

  function deleteSelectedClip() {
    const clipId = requireSelectedClip("Delete");
    if (!clipId) return;
    videoRequest("/api/video/delete", { method: "POST", body: { project_id: currentProject.id, clip_id: clipId } })
      .then((r) => {
        if (!r.ok) { showToast(`Delete failed: ${serverError(r)}`); return; }
        selectedClipId = "";
        loadProject(currentProject.id);
        showToast("Clip deleted from the timeline.");
      });
  }

  function undoLastEdit() {
    if (!currentProject) { showToast("Undo needs an open project that has had an edit."); return; }
    videoRequest("/api/video/undo", { method: "POST", body: { project_id: currentProject.id } })
      .then((r) => {
        if (!r.ok) { showToast(`Undo failed: ${serverError(r)}`); return; }
        loadProject(currentProject.id);
        showToast(r.data.message || "Last edit undone.");
      });
  }

  // "AI Generate" adds sound to a clip through the real MMAudio model; it needs
  // a clip fal can fetch, so it asks for a public video URL and says plainly when
  // there is nothing to add sound to. No script, no fake result.
  function generateClipAudio() {
    const source = currentVideoSource();
    if (!source || !/^https?:\/\//i.test(source)) {
      showToast("AI Generate adds sound to a clip — load a stock video (or a generated clip) into the preview first.");
      return;
    }
    if (!canSpend) { showToast("Sign in to generate AI audio."); return; }
    inlineScriptPrompt("AI Generate adds synchronised sound to the clip in the preview. Describe the sound (optional).", "AI Generate", (promptText) => {
      fetch(AUDIO_API, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({ audio_model: "mmaudio_v2", video_url: source, prompt: promptText, seconds: 8, confirmed: false, email: userEmail }),
      })
        .then((r) => r.json().then((d) => ({ ok: r.ok, d })))
        .then(({ ok, d }) => {
          const quote = d.pricing || {};
          if (!ok || !quote.tokens_needed) { showToast(d.detail || d.error || "AI audio is unavailable right now."); return; }
          inlineConfirm(`AI audio for the clip: ${quote.tokens_needed} token(s) (${quote.cost}). Generate now?`, () => {
            fetch(AUDIO_API, {
              method: "POST",
              headers: authHeaders(),
              body: JSON.stringify({ audio_model: "mmaudio_v2", video_url: source, prompt: promptText, seconds: 8, confirmed: true, email: userEmail }),
            })
              .then((r) => r.json().then((d2) => ({ ok: r.ok, d: d2 })))
              .then(({ ok: ok2, d: d2 }) => {
                if (!ok2 || !d2.success) { const why = d2.detail || d2.error || "Audio generation failed"; showToast(`${typeof why === "string" ? why : "Audio generation failed"} — no tokens were spent.`); return; }
                balance = d2.tokens_available != null ? Number(d2.tokens_available) : Math.max(0, balance - (d2.tokens_spent || 0));
                updateTokenDisplay();
                addAudioClip("AI audio", d2.audio_url || "", d2.tokens_spent || 0);
                addAudioToProject(`AI audio — ${promptText.slice(0, 20) || "clip sound"}`, d2.audio_url || "", 8);
                addActivity("Audio added", `AI audio · -${d2.tokens_spent || 0} tokens`, "negative");
                showToast(`AI audio ready — ${d2.tokens_spent || 0} token(s) spent.`);
              });
          });
        })
        .catch(() => showToast("AI audio request failed — no tokens were spent."));
    });
  }

  document.querySelectorAll(".tool-btn").forEach((btn) => {
    btn.addEventListener("click", function () {
      // The music library's own controls (#musicLibGo, its source filters, Close)
      // and Add text carry dedicated handlers; without this guard their click ALSO
      // reached the "isn't connected yet" fallback below and, for a music Search,
      // left that false toast on screen after the real search ran.
      if (this.closest("#musicLibBox") || this.id === "addTextBtn" || this.id === "chatSend" || this.id === "chatClose") return;
      const icon = this.querySelector("i");
      const action = icon ? icon.className : "";
      const label = this.dataset.tool || this.textContent.trim();

      if (action.includes("scissors") || label === "Split") {
        splitSelectedClip();
      } else if (action.includes("trash") || label === "Delete") {
        deleteSelectedClip();
      } else if (action.includes("arrows-alt-h") || label === "Trim") {
        trimSelectedClip();
      } else if (action.includes("undo") || label === "Undo") {
        undoLastEdit();
      } else if (action.includes("upload") || label === "Upload audio") {
        // Real: opens the file picker; the change handler POSTs /api/upload/file.
        if (audioFileInput) audioFileInput.click();
        else showToast("Audio upload isn’t available in this browser.");
      } else if (action.includes("fa-music") || label === "Music library") {
        // Owner 2026-09-25: "the audio library button links to video and pictures."
        // It used to toast "No music catalogue yet" and call showView("gallery"),
        // which sent the creator to the PHOTO/VIDEO library. There IS a music
        // catalogue now. The panel lives at the foot of the left rail (the owner
        // moved it into the deleted Videos Created slot), so this TOGGLES it rather
        // than creating it - a second click closing it is what the demo does too.
        toggleMusicLibrary();
      } else if (action.includes("fa-robot") && label.includes("AI generate")) {
        generateClipAudio();
      } else if (action.includes("microphone") || label === "Voiceover") {
        // Honest: this is text-to-speech through /api/ai/generate-audio, not a mic
        // recording. "Voiceover recording started" was a promise with no recorder.
        inlineScriptPrompt("Voiceover uses AI text-to-speech (ElevenLabs). Type the script.", "Generate", (text) => generateVoiceover(text, "Voiceover"));
      } else if (action.includes("closed-captioning") || label === "Auto captions") {
        // Owner 2026-09-23: "auto captions - please build." This is now REAL speech
        // recognition (OpenAI Whisper via POST /api/video/captions), not a redirect to
        // the manual text box it used to be.
        startAutoCaptions();
      } else if (action.includes("fa-image") || label === "Generate B-roll") {
        // There is no dedicated B-roll service. The only generator that exists is
        // the text-to-video one above; say that instead of implying a B-roll feature.
        showToast("No B-roll feature — the “Generate a video” box above is the only generator, and its clips can be cut in as B-roll. No tokens used.");
        // The prompt box is `readonly` and opens the typing overlay on click, so
        // focusing it would leave the user stranded. Open the overlay directly.
        openPromptOverlay();
      } else if (action.includes("palette") || label === "Color grade") {
        // Owner 2026-09-23: "ai color not built". Now it applies a real ffmpeg
        // colour preset (POST /api/video/grade).
        startFinishFilter("grade");
      } else if (action.includes("magic") || label === "Enhance") {
        // Owner 2026-09-23: "when you hit 'Enhance' it says ai enhance is not built."
        // Now it runs a real ffmpeg enhance (POST /api/video/enhance).
        startFinishFilter("enhance");
      } else {
        showToast(`${label} isn’t connected yet — no tokens were used.`);
      }
    });
  });

  // ---------------------------------------------------------------
  // PUBLISH + SAVE (real endpoints, real answers)
  // ---------------------------------------------------------------
  // Platform status comes from the server. The buttons used to toggle a local
  // class and announce a publish that never left the browser; now a platform
  // that has no credentials says so, and Publish reports what the uploader
  // actually returned.
  let platformStatus = {};
  const selectedPlatforms = new Set();

  function loadPlatformStatus() {
    return fetch(`${API_BASE}/api/upload/platforms`, { headers: authHeaders() })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("platforms"))))
      .then((data) => { platformStatus = data.status || {}; return platformStatus; })
      .catch(() => ({}));
  }

  function platformIsReady(name) {
    const key = String(name || "").toLowerCase();
    const row = platformStatus[key];
    return Boolean(row && row.ready);
  }

  document.querySelectorAll(".platform-btn").forEach((btn) => {
    btn.addEventListener("click", function () {
      const platform = this.dataset.platform || this.textContent.trim();
      const key = platform.toLowerCase();
      if (selectedPlatforms.has(key)) {
        selectedPlatforms.delete(key);
        this.classList.remove("active");
        return;
      }
      selectedPlatforms.add(key);
      this.classList.add("active");
      if (!platformIsReady(key)) {
        showToast(`${platform} is selected, but this account has no credentials for it yet — connect it under Growth Tools before publishing.`);
      } else {
        showToast(`${platform} selected.`);
      }
    });
  });

  // ---------------------------------------------------------------
  // YOUTUBE — the NIBVOK BRAND CHANNEL (owner decision, locked)
  // ---------------------------------------------------------------
  // ONE OAuth connection; uploads go to the brand channel. There is deliberately
  // no per-user Google OAuth here. State comes from /api/studio/youtube/status,
  // and Connect opens the real consent URL from /api/studio/auth/youtube/url.
  // If the brand OAuth client is not configured, the UI SAYS SO plainly instead
  // of opening a consent screen that cannot complete (honesty rule).
  const YOUTUBE_STATUS = `${API_BASE}/api/social/youtube/status`;
  const YOUTUBE_URL = `${API_BASE}/api/social/auth/youtube/url`;
  const youtubeStateEl = document.getElementById("youtubeConnectState");
  const youtubeBtn = document.getElementById("youtubeConnectBtn");
  const youtubeNoteEl = document.getElementById("youtubeConnectNote");

  function loadYouTubeStatus() {
    if (!youtubeStateEl) return Promise.resolve();
    return fetch(YOUTUBE_STATUS, { headers: authHeaders() })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("youtube-status"))))
      .then((data) => {
        if (data.connected) {
          youtubeStateEl.textContent = data.account_name ? `Connected — ${data.account_name}` : "Connected";
          if (youtubeBtn) { youtubeBtn.disabled = false; youtubeBtn.innerHTML = '<i class="fab fa-youtube"></i> Reconnect brand channel'; }
        } else {
          youtubeStateEl.textContent = "Not connected";
          if (youtubeBtn) youtubeBtn.disabled = false;
        }
        if (youtubeNoteEl) {
          // Owner 2026-10-10: removed the "YouTube is not configured yet — ask the
          // operator to set the brand OAuth client." wording. The note stays empty
          // when not configured (the state line already reads "Not connected").
          youtubeNoteEl.textContent = data.configured ? (data.note || "") : "";
        }
        if (!data.configured && youtubeBtn) youtubeBtn.disabled = true;
        return data;
      })
      .catch(() => { if (youtubeStateEl) youtubeStateEl.textContent = "Unknown"; });
  }

  if (youtubeBtn) {
    youtubeBtn.addEventListener("click", function () {
      fetch(YOUTUBE_URL, { headers: authHeaders() })
        .then((r) => (r.ok ? r.json() : Promise.reject(new Error("youtube-url"))))
        .then((data) => {
          if (!data.configured || !data.auth_url) {
            showToast(data.message || "YouTube is not configured yet.");
            return;
          }
          // A real navigation to Google's consent screen — nothing is faked.
          window.location.href = data.auth_url;
        })
        .catch(() => showToast("Could not start the YouTube connection."));
    });
  }
  loadYouTubeStatus();

  // Owner 2026-09-30: "the 3 dots to the right of the video, add rename link, so
  // user can rename." The viewer kebab holds Rename today; it opens the SAME name
  // popup the project cards use, so a rename saves through one PATCH path
  // (openProjectRename -> saveProjectName -> PATCH /api/video/project/:id).
  (function initPreviewMenu() {
    const btn = document.getElementById("previewMenuBtn");
    const panel = document.getElementById("previewMenuPanel");
    const renameBtn = document.getElementById("previewRenameBtn");
    if (!btn || !panel) return;
    function close() {
      panel.hidden = true;
      btn.setAttribute("aria-expanded", "false");
    }
    function toggle() {
      const willOpen = panel.hidden;
      panel.hidden = !willOpen;
      btn.setAttribute("aria-expanded", String(willOpen));
    }
    btn.addEventListener("click", (e) => { e.stopPropagation(); toggle(); });
    document.addEventListener("click", (e) => {
      if (!panel.hidden && !panel.contains(e.target) && e.target !== btn) close();
    });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
    if (renameBtn) {
      renameBtn.addEventListener("click", () => {
        close();
        if (!currentProject || !currentProject.id) {
          showToast("Open or create a project first to rename it.");
          return;
        }
        openProjectRename(currentProject.id, currentProject.name || "");
      });
    }
  })();

  document.getElementById("publishBtn").addEventListener("click", function () {
    if (!selectedPlatforms.size) {
      showToast("Pick at least one platform below first.");
      return;
    }
    const ready = Array.from(selectedPlatforms).filter(platformIsReady);
    if (!ready.length) {
      showToast(`No credentials for ${Array.from(selectedPlatforms).join(", ")} — connect a platform first. Nothing was published and no tokens were used.`);
      return;
    }
    const videoClip = projectClips().find((c) => c.type !== "image" && c.track !== "audio");
    const videoUrl = videoClip ? (videoClip.path || "") : "";
    if (!videoUrl) {
      showToast("Publish needs a video clip in the project — generate one first.");
      return;
    }
    showToast("Publishing…");
    videoRequest("/api/upload/publish", {
      method: "POST",
      body: {
        platforms: ready,
        title: (currentProject && currentProject.name) || "NIBVOK video",
        caption: (currentProject && currentProject.name) || "NIBVOK video",
        video_url: videoUrl,
      },
    }).then((r) => {
      const results = (r.data && r.data.results) || {};
      const ok = Object.keys(results).filter((p) => results[p] && results[p].success);
      const bad = Object.keys(results).filter((p) => !(results[p] && results[p].success));
      if (ok.length) {
        showToast(`Published to ${ok.join(", ")}.${bad.length ? ` Failed: ${bad.join(", ")}.` : ""}`);
        addActivity("Video published", `to ${ok.join(", ")}`, "");
      } else {
        const first = bad.length ? (results[bad[0]].error || results[bad[0]].detail || "upload failed") : serverError(r);
        showToast(`Publish failed: ${first}`);
      }
    });
  });

  // "Save" must not claim a save it did not perform. It writes the project to
  // disk through the API and reports the server's answer.
  document.getElementById("saveBtn").addEventListener("click", function () {
    ensureProject().then((project) => {
      if (!project) return;
      videoRequest(`/api/video/project/${project.id}/save`, { method: "POST" }).then((r) => {
        if (r.ok && r.data.saved) {
          showToast("Project saved.");
          loadProjects();
        } else {
          showToast(`Save failed: ${serverError(r)}`);
        }
      });
    });
  });

  // Preview controls drive the real <video> element that holds the generated
  // clip. They used to only swap an icon and toast "Video paused" with no media
  // element behind them, so the control did nothing at all.
  function hasVideo() {
    return Boolean(previewVideo && previewVideo.getAttribute("src"));
  }

  // Owner 2026-10-04: "we need a button on video screen so user can add to timeline or
  // draft." The two actions act on whatever clip is on the viewer, so their enabled
  // state is derived from the same fact the rest of the surface uses — a real src —
  // rather than tracked separately and allowed to drift.
  function syncScreenActions() {
    const ready = hasVideo() && previewMediaKind === "video";
    if (addToTimelineBtn) addToTimelineBtn.disabled = !ready;
    if (sendToPreviewBtn) sendToPreviewBtn.disabled = !ready;
    if (saveDraftBtn) saveDraftBtn.disabled = !ready;
  }

  // A human name for the clip on the screen: the file's own basename, tidied. Used as
  // the timeline clip's name so two screen adds never both read "AI clip".
  function previewClipName() {
    const src = (previewVideo && previewVideo.getAttribute("src")) || "";
    const base = src.split("?")[0].split("/").pop() || "";
    const clean = decodeURIComponent(base).replace(/\.[a-z0-9]+$/i, "").replace(/[-_]+/g, " ").trim();
    return clean.slice(0, 60) || "Screen clip";
  }

  // The preview surface has exactly three honest states, and this is the ONE writer of
  // the overlay/loading visibility so they cannot disagree:
  //   empty       -> play circle shown (nothing to play yet)
  //   loading     -> play circle hidden, "Loading video…" shown
  //   playing OR
  //   paused-with-  -> play circle hidden (media is on screen), loading hidden
  //   media loaded
  // Owner 2026-09-29 item 1: "Hide it when a video or image is showing/playing; show it
  // only when paused/empty." A video stopped mid-clip still has its frame on screen, so
  // the circle stays hidden; the transport play/pause button (togglePlayBtn) is the
  // control in that state.
  function syncPreviewOverlay() {
    const hasMedia = Boolean(previewMediaKind); // set for image AND video
    if (previewOverlay) previewOverlay.hidden = hasMedia;
    if (previewLoading && hasMedia && previewMediaKind === "video") {
      // Still loading until the element reports a duration; metadata clears this.
      previewLoading.hidden = Boolean(previewVideo && previewVideo.duration);
    } else if (previewLoading) {
      previewLoading.hidden = true;
    }
  }

  function syncPlayIcon() {
    const playing = hasVideo() && !previewVideo.paused;
    const cls = playing ? "fas fa-pause" : "fas fa-play";
    playBtn.querySelector("i").className = cls;
    if (togglePlayBtn) togglePlayBtn.querySelector("i").className = cls;
    syncPreviewOverlay();
  }

  function togglePlay() {
    if (!hasVideo()) {
      showToast("No video loaded yet — generate one above.");
      return;
    }
    if (previewVideo.paused) playFromPlayhead();
    else previewVideo.pause();
    syncPlayIcon();
  }

  // ---------------------------------------------------------------
  // MEDIA ON THE VIDEO SCREEN + THE TIMELINE SLIDER
  // ---------------------------------------------------------------
  // Nothing used to put media in the preview: the stock strip cards had no click
  // handler at all, and a timeline click only set a selection flag. Both now load
  // the item into #previewVideo (photos go on the poster layer, because a <video>
  // element cannot render a still), and the slider becomes usable only once there
  // is a real video with a real duration.
  let previewMediaKind = "";
  let scrubberEl = null;

  function previewThumbnailEl() {
    return document.querySelector(".preview-thumbnail");
  }

  function cssUrlValue(url) {
    return String(url || "").replace(/["\\]/g, (ch) => encodeURIComponent(ch));
  }

  // Only a URL the browser can actually request belongs in the preview. A raw
  // filesystem path (e.g. /root/... or temp/video/...) is not served by the
  // static mount, so it is rejected here instead of producing a silent 404 tile.
  function browserLoadableUrl(url) {
    const value = String(url || "").trim();
    if (!value) return "";
    if (/^(https?:)?\/\//i.test(value) || value.startsWith("data:") || value.startsWith("blob:")) return value;
    if (value.startsWith("/media/") || value.startsWith("/assets/") || value.startsWith("/studio-ads/")
      || value.startsWith("media/") || value.startsWith("assets/") || value.startsWith("studio-ads/")) return value;
    return "";
  }

  function clipKind(clip) {
    if (!clip) return "";
    if (clip.type === "image") return "image";
    if (clip.type === "audio" || clip.track === "audio") return "audio";
    return "video"; // video clips and burned-in text overlays both render to mp4
  }

  function clipUrl(clip) {
    if (!clip) return "";
    const meta = clip.metadata || {};
    const raw = clip.type === "text" ? (meta.url || clip.path) : clip.path;
    return browserLoadableUrl(raw);
  }

  function setPlayheadPercent(pct) {
    const clamped = Math.max(0, Math.min(100, Number(pct) || 0));
    playheadPercent = clamped;
    if (playhead) playhead.style.left = clamped + "%";
    if (timelineProgress) timelineProgress.style.width = clamped + "%";
    const input = scrubberEl;
    if (input && document.activeElement !== input) input.value = String(clamped);
    // Drives the coloured "played" fill on the scrub bar (studio.css reads
    // --scrub-pct). Set on every move so the fill always matches the real
    // position, including the disabled/no-media case (0%).
    if (input) input.style.setProperty("--scrub-pct", clamped + "%");
    return clamped;
  }

  function updatePreviewTime() {
    const el = document.getElementById("previewTime");
    if (!el) return;
    if (previewMediaKind === "image") { el.textContent = "Still image"; return; }
    if (!hasVideo() || !previewVideo.duration) { el.textContent = "--:-- / --:--"; return; }
    // On a multi-shot project the readout is position on the WHOLE timeline.
    if (videoSequence.length > 1 && isPreviewInSequence()) {
      el.textContent = `${fmtTime(previewSequenceTime())} / ${fmtTime(sequenceTotal)}`;
      return;
    }
    el.textContent = `${fmtTime(previewVideo.currentTime)} / ${fmtTime(previewVideo.duration)}`;
  }

  // Move the playhead and, when a video is loaded, seek to match. This is the one
  // path used by the slider, the timeline bar and playback updates, so the drawn
  // position and the real position can never drift apart.
  function seekToPercent(pct) {
    const clamped = setPlayheadPercent(pct);
    // With more than one shot, the slider position is a time on the WHOLE timeline,
    // so seeking across a boundary loads the shot that owns that instant.
    if (videoSequence.length > 1 && isPreviewInSequence()) {
      const total = sequenceTotal || projectDuration() || 0;
      const target = total ? (clamped / 100) * total : 0;
      const idx = sequenceIndexAt(target);
      const entry = videoSequence[idx];
      const local = Math.max(0, Math.min(entry.dur, target - entry.start));
      if (idx !== previewIndex || !previewVideo.getAttribute("src")) {
        loadSequenceEntry(idx, local);
      } else if (previewVideo.duration) {
        try { previewVideo.currentTime = local; } catch (e) {}
      }
    } else if (hasVideo() && previewVideo.duration) {
      try { previewVideo.currentTime = (clamped / 100) * previewVideo.duration; } catch (e) {}
    }
    updatePreviewTime();
  }

  // The control is Agent B's markup. Until it lands (and if the page is ever
  // served without it), create the identical element so the timeline still works.
  function scrubber() {
    if (scrubberEl && document.body.contains(scrubberEl)) return scrubberEl;
    scrubberEl = document.getElementById("timelineScrub");
    if (!scrubberEl) {
      const host = document.querySelector(".preview-timeline");
      if (!host) return null;
      const input = document.createElement("input");
      input.type = "range";
      input.id = "timelineScrub";
      input.className = "timeline-slider";
      input.min = "0";
      input.max = "100";
      input.step = "0.1";
      input.value = "0";
      input.disabled = true;
      input.setAttribute("aria-label", "Timeline position");
      host.insertBefore(input, host.firstChild);
      scrubberEl = input;
    }
    if (scrubberEl && !scrubberEl.dataset.bound) {
      scrubberEl.dataset.bound = "1";
      scrubberEl.addEventListener("input", function () { seekToPercent(Number(this.value)); });
      scrubberEl.addEventListener("change", function () { seekToPercent(Number(this.value)); });
    }
    return scrubberEl;
  }

  function setScrubEnabled(enabled) {
    const input = scrubber();
    if (!input) return;
    input.disabled = !enabled;
    input.classList.toggle("ready", Boolean(enabled));
  }

  // ------------------------------------------------------------------
  // P3 — HOVER / SCRUB FRAME PREVIEW (owner 2026-10-11). Hovering the scrub bar
  // shows the frame at that time (the `mep` time-rail-thumbnails pattern), grabbed
  // client-side from the SAME sequence the preview and lanes use. No server render;
  // a frame that cannot be decoded shows the time and NO image (never a fake).
  // ------------------------------------------------------------------
  const hoverFrameCache = new Map(); // url@roundedLocalTime -> dataURL ("" = failed)

  function hoverPreviewEls() {
    return {
      box: document.getElementById("timelineHover"),
      img: document.getElementById("timelineHoverImg"),
      time: document.getElementById("timelineHoverTime"),
    };
  }

  function hideHoverPreview() {
    const { box } = hoverPreviewEls();
    if (box) box.hidden = true;
  }

  function showHoverPreviewAt(pct) {
    const total = sequenceTotal || timelineTotal();
    if (!total || !videoSequence.length) return;
    const { box, img, time } = hoverPreviewEls();
    if (!box) return;
    const t = Math.max(0, Math.min(1, pct)) * total;
    const idx = sequenceIndexAt(t);
    const entry = videoSequence[idx];
    if (!entry) return;
    const local = Math.max(0, t - entry.start);
    box.hidden = false;
    box.style.left = `${(Math.max(0, Math.min(1, pct)) * 100).toFixed(2)}%`;
    if (time) time.textContent = fmtTime(t);
    const key = `${entry.url}@${(Math.round(local * 2) / 2).toFixed(1)}`;
    if (hoverFrameCache.has(key)) {
      const u = hoverFrameCache.get(key);
      if (img) { img.hidden = !u; img.src = u || ""; }
      return;
    }
    if (img) { img.hidden = true; img.src = ""; }
    grabFrameDataUrl(entry.url, local).then((u) => {
      hoverFrameCache.set(key, u || "");
      // Only paint if the pointer is still on this position.
      const cur = hoverPreviewEls();
      if (cur.box && !cur.box.hidden && cur.box.style.left === `${(Math.max(0, Math.min(1, pct)) * 100).toFixed(2)}%`) {
        if (cur.img) { cur.img.hidden = !u; cur.img.src = u || ""; }
      }
    });
  }

  function initTimelineHoverPreview() {
    const bar = document.getElementById("timelineBar");
    if (!bar || bar.dataset.hoverBound) return;
    bar.dataset.hoverBound = "1";
    const onMove = function (e) {
      const rect = bar.getBoundingClientRect();
      if (!rect.width) return;
      showHoverPreviewAt((e.clientX - rect.left) / rect.width);
    };
    bar.addEventListener("mousemove", onMove);
    bar.addEventListener("mouseleave", hideHoverPreview);
    // Touch: a tap on the bar previews that instant, then hides when the finger lifts.
    bar.addEventListener("touchstart", function (e) {
      const rect = bar.getBoundingClientRect();
      if (!rect.width || !e.touches[0]) return;
      showHoverPreviewAt((e.touches[0].clientX - rect.left) / rect.width);
    }, { passive: true });
    bar.addEventListener("touchend", hideHoverPreview);
  }

  // A photo cannot be seeked, so it goes on the existing poster layer and the
  // slider stays disabled — that is the honest state, not a fake timeline.
  function showPreviewStill(url) {
    previewMediaKind = url ? "image" : "";
    if (previewVideo) {
      previewVideo.removeAttribute("src");
      try { previewVideo.load(); } catch (e) {}
    }
    syncScreenActions();
    const thumb = previewThumbnailEl();
    if (thumb) {
      thumb.style.display = "";
      if (url) {
        thumb.style.backgroundImage = `url("${cssUrlValue(url)}")`;
        thumb.style.backgroundSize = "cover";
        thumb.style.backgroundPosition = "center";
      } else {
        thumb.style.backgroundImage = "";
      }
    }
    setPlayheadPercent(0);
    setScrubEnabled(false);
    updatePreviewTime();
    syncPlayIcon();
  }

  // The still shown WHILE a video loads (owner 2026-09-29 item 6). A generated job
  // has no thumbnail of its own, so a sibling `<name>-poster.jpg` next to the file
  // is used when one exists; otherwise the last frame is grabbed locally
  // (#previewVideo.currentTime = 0.05 after metadata) so the wait shows a frame, not
  // a blank stage. A broken poster is dropped on load error, never a broken tile.
  function posterFor(url) {
    const s = String(url || "");
    if (!/\.mp4(\?|$)/i.test(s)) return "";
    return s.replace(/\.mp4(\?|$)/i, "-poster.jpg$1");
  }

  let pendingPosterUrl = "";

  function showPosterFrame(url, hintUrl) {
    const thumb = previewThumbnailEl();
    // A caller that already HAS a thumbnail (stock video rows carry `item.thumbnail`)
    // passes it as `hintUrl`, which beats guessing a sibling file name.
    const poster = hintUrl || posterFor(url);
    if (!thumb || !poster) return false;
    thumb.style.display = "";
    thumb.style.backgroundImage = `url("${cssUrlValue(poster)}")`;
    thumb.style.backgroundSize = "cover";
    thumb.style.backgroundPosition = "center";
    // Probe once per load; a 404 clears the layer so it never shows a blank box.
    const probe = new Image();
    probe.onerror = function () {
      if (thumb.style.backgroundImage.indexOf(cssUrlValue(poster)) !== -1) {
        thumb.style.backgroundImage = "";
        thumb.style.display = "none";
      }
    };
    probe.src = poster;
    return true;
  }

  function loadPreviewMedia(url, kind, posterHint) {
    const src = browserLoadableUrl(url);
    if (!src) { showToast("That media has no file the browser can load."); return false; }
    if (kind === "image") { showPreviewStill(src); return true; }
    if (!previewVideo) return false;
    previewMediaKind = "video";
    // Item 6: set src and call load() IMMEDIATELY, then hook metadata BEFORE the
    // first paint so the held poster can be swapped for a real frame. `preload=none`
    // (see studio.html) stops the browser pre-fetching metadata on its own; load()
    // here is what starts the fetch, so nothing is deferred behind an await.
    pendingPosterUrl = src;
    previewVideo.setAttribute("src", src);
    // Remember which shot of the sequence this is, so the playhead and multi-shot
    // playback know where the clip on screen sits in the timeline.
    const seqEntry = sequenceFor(src);
    if (seqEntry) previewIndex = videoSequence.indexOf(seqEntry);
    let heldPoster = false;
    const onFirstFrame = function () {
      previewVideo.removeEventListener("loadeddata", onFirstFrame);
      if (heldPoster) { const t = previewThumbnailEl(); if (t) t.style.display = "none"; }
      // A local last-frame grab: cheap (already-buffered frames), and gives the
      // loader a real picture of the creator's own video while it streams.
      try { if (!previewVideo.duration) previewVideo.currentTime = 0.05; } catch (e) {}
    };
    previewVideo.addEventListener("loadeddata", onFirstFrame);
    try { previewVideo.load(); } catch (e) {}
    heldPoster = showPosterFrame(src, posterHint);
    setScrubEnabled(false); // enabled again once the browser reports a duration
    syncPlayIcon();
    syncScreenActions();
    updatePreviewTime();
    // Owner 2026-09-25: "when a video is loaded to screen, a pop shall always pop up to
    // be named and moved to projects immediately to store users work." This is the one
    // choke point every video reaches the screen through (generation, gallery, upload
    // preview), so hooking here means no path can skip the save. Guarded inside
    // onVideoLoadedToScreen to once per URL, and it never blocks the media load.
    if (typeof onVideoLoadedToScreen === "function") onVideoLoadedToScreen(url);
    return true;
  }

  function initPreviewControls() {
    scrubber();
    setPlayheadPercent(0);
    updatePreviewTime();
    updateTimelineTimeLabels();
    if (!previewVideo) return;
    previewVideo.addEventListener("loadedmetadata", function () {
      previewMediaKind = "video";
      // Item 6: do NOT hide the thumbnail here. Metadata arrives before any frame is
      // decoded, so hiding the held poster now would flash a blank stage. The poster
      // (or the grabbed frame) is cleared by the `loadeddata` handler in
      // loadPreviewMedia, which fires when the first frame is actually available.
      setScrubEnabled(true);
      updateTimelineTimeLabels();
      updatePreviewTime();
      syncPlayIcon();
      // A newly loaded clip resets the element's own mute/volume, so the bar and
      // the icon are re-read from the media rather than left showing the last
      // clip's level.
      syncVolumeUI();
    });
    previewVideo.addEventListener("durationchange", function () {
      if (previewVideo.duration) setScrubEnabled(true);
    });
    previewVideo.addEventListener("timeupdate", function () {
      if (!previewVideo.duration) return;
      // On a multi-shot project the playhead is the position on the WHOLE timeline;
      // on a single clip it is the position inside that clip. Either way the timeline
      // cursor mirrors it, so the two playheads can never drift apart.
      if (videoSequence.length > 1 && isPreviewInSequence()) {
        setCursorSeconds(previewSequenceTime());
      } else {
        setCursorSeconds(previewVideo.currentTime);
      }
      updatePreviewTime();
    });
    previewVideo.addEventListener("play", syncPlayIcon);
    previewVideo.addEventListener("pause", syncPlayIcon);
    previewVideo.addEventListener("ended", function () {
      // Multi-shot project: roll straight into the next shot, so play runs the whole
      // timeline (owner 2026-10-04). A single clip just resets the play icon.
      if (advanceSequence()) return;
      syncPlayIcon();
    });
    previewVideo.addEventListener("emptied", function () {
      setScrubEnabled(false);
      setPlayheadPercent(0);
      updatePreviewTime();
      // Do NOT clear previewMediaKind here: a still sets it to "image" just before this
      // fires, and a fresh video load sets it to "video" just before this fires. Clearing
      // it would pop the play circle back over media that is about to paint. Just
      // re-derive the overlay/loading state from what previewMediaKind already says.
      syncPlayIcon();
      syncScreenActions();
    });
    previewVideo.addEventListener("error", function () {
      setScrubEnabled(false);
      updatePreviewTime();
      // A failed load leaves nothing playable, so the centred play circle is the honest
      // control to offer again (clicking it re-issues the load).
      previewMediaKind = "";
      syncPlayIcon();
      syncScreenActions();
    });
    setScrubEnabled(hasVideo());
    // An empty studio shows the centred play circle (the pre-existing behaviour the
    // markup no longer hardcodes). This is the initial paint of item 1's state machine.
    syncPreviewOverlay();
    syncScreenActions();
  }

  // The ruler is drawn ONLY when a real duration exists. Before that the row is
  // hidden instead of showing an invented 00:00-03:00 span: those labels used to
  // be hardcoded in the markup, so an empty studio advertised a length the
  // project did not have, next to a bar painted at a fake 35%. Owner 2026-09-20.
  //
  // Time marks ON the preview scrub bar (owner 2026-09-22: "timelines need to have
  // time marks on the bar"). The demo has painted these since then; the real Studio's
  // bar carried none, so the scale showed in the lanes but not on the bar above them.
  // Marks are placed as a PERCENT of the bar's own width, so a resize needs no redraw.
  function paintBarTicks(total) {
    const host = document.getElementById("barTicks");
    if (!host) return;
    if (!total) { host.innerHTML = ""; return; }
    const bar = document.getElementById("timelineBar");
    const width = bar ? bar.clientWidth : 0;
    const perSec = width > 0 ? width / total : 0;
    const minorStep = perSec >= TL_MINOR_MIN_PX * TL_MINOR_PER_SECOND
      ? 1 / TL_MINOR_PER_SECOND
      : 0;
    let html = "";
    if (minorStep) {
      const count = Math.round(total / minorStep);
      for (let i = 0; i <= count; i++) {
        const t = i * minorStep;
        if (Math.abs(t - Math.round(t)) < 1e-6) continue;
        html += `<div class="bar-tick is-minor" style="left:${((t / total) * 100).toFixed(2)}%"></div>`;
      }
    }
    const step = niceTimeStep(total / 8);
    for (let t = 0; t <= total + 1e-6; t += step) {
      html += `<div class="bar-tick${t === 0 ? " is-zero" : ""}" style="left:${((t / total) * 100).toFixed(2)}%"></div>`;
    }
    host.innerHTML = html;
  }

  function updateTimelineTimeLabels() {
    const row = document.getElementById("timelineTime");
    const times = row ? row.querySelectorAll("span") : [];
    if (!row || !times.length) return;
    // Same total the lanes and player use: the SUM of the shots on a multi-shot
    // project, not one clip's length.
    const total = timelineTotal();
    paintBarTicks(total);
    if (!total) { row.hidden = true; return; }
    times.forEach((el, index) => {
      el.textContent = fmtTime((total / Math.max(1, times.length - 1)) * index);
    });
    row.hidden = false;
  }

  initPreviewControls();
  initTimelineCursor();

  playBtn.addEventListener("click", togglePlay);
  togglePlayBtn.addEventListener("click", function (e) {
    e.stopPropagation();
    togglePlay();
  });

  document.getElementById("backBtn").addEventListener("click", function () {
    if (!hasVideo()) { showToast("No video loaded yet."); return; }
    previewVideo.currentTime = Math.max(0, previewVideo.currentTime - 5);
  });
  document.getElementById("fwdBtn").addEventListener("click", function () {
    if (!hasVideo()) { showToast("No video loaded yet."); return; }
    previewVideo.currentTime = Math.min(previewVideo.duration || 0, previewVideo.currentTime + 5);
  });
  // Volume bar + mute are two views of the SAME two properties (`muted` and
  // `volume`). Owner 2026-09-25: "video controls should have a volume bar." A
  // slider that could disagree with the speaker icon would be worse than no
  // slider, so each control writes through this one function.
  const volumeSlider = document.getElementById("volumeSlider");
  function syncVolumeUI() {
    const icon = document.querySelector("#muteBtn i");
    const level = previewVideo.muted ? 0 : previewVideo.volume;
    if (volumeSlider) volumeSlider.value = String(level);
    if (icon) {
      icon.className =
        level === 0 ? "fas fa-volume-mute"
        : level < 0.5 ? "fas fa-volume-down"
        : "fas fa-volume-up";
    }
  }
  document.getElementById("muteBtn").addEventListener("click", function () {
    if (!hasVideo()) { showToast("No video loaded yet."); return; }
    // A mute at zero volume would otherwise be a no-op that looks broken, so
    // unmuting restores an audible level rather than staying silent.
    if (previewVideo.muted && previewVideo.volume === 0) previewVideo.volume = 1;
    previewVideo.muted = !previewVideo.muted;
    syncVolumeUI();
  });
  if (volumeSlider) {
    volumeSlider.addEventListener("input", function () {
      const level = parseFloat(this.value);
      if (isNaN(level)) return;
      previewVideo.volume = Math.max(0, Math.min(1, level));
      // Dragging to zero IS muting, and dragging back up un-mutes - otherwise the
      // icon would still read muted while sound is plainly playing.
      previewVideo.muted = level === 0;
      syncVolumeUI();
    });
  }
  document.getElementById("expandBtn").addEventListener("click", function () {
    const stage = document.querySelector(".preview-container");
    if (!stage) return;
    if (!document.fullscreenElement) stage.requestFullscreen && stage.requestFullscreen();
    else document.exitFullscreen && document.exitFullscreen();
  });
  // Back / Forward step the EDITS, not the playhead (see stepHistory).
  const historyBackBtn = document.getElementById("historyBackBtn");
  if (historyBackBtn) historyBackBtn.addEventListener("click", function () { stepHistory("back"); });
  const historyFwdBtn = document.getElementById("historyFwdBtn");
  if (historyFwdBtn) historyFwdBtn.addEventListener("click", function () { stepHistory("forward"); });
  // Owner 2026-10-04: the video-screen actions. "Add to timeline" commits the clip on
  // the viewer to the open project (createProject is idempotent via ensureProject).
  // "Save as draft" makes sure the project exists; a project with no clips is exactly
  // what the Drafts folder lists, so the work survives navigation away.
  if (addToTimelineBtn) addToTimelineBtn.addEventListener("click", function () {
    const src = previewVideo && previewVideo.getAttribute("src");
    if (!src) { showToast("Load a clip on the video screen first."); return; }
    const seconds = (previewVideo && previewVideo.duration) || 0;
    addClipToProject({
      name: previewClipName(),
      url: src,
      duration: seconds > 0 ? Math.round(seconds) : 5,
      type: "video",
      track: "video",
    }).then(function (clip) {
      if (clip) showToast("Added to the timeline.");
    });
  });
  // Owner 2026-10-11: "Send to preview" — the same add, named for the viewer→preview trip.
  if (sendToPreviewBtn) sendToPreviewBtn.addEventListener("click", function () {
    const src = previewVideo && previewVideo.getAttribute("src");
    if (!src) { showToast("Load a clip on the video screen first."); return; }
    const seconds = (previewVideo && previewVideo.duration) || 0;
    addClipToProject({
      name: previewClipName(),
      url: src,
      duration: seconds > 0 ? Math.round(seconds) : 5,
      type: "video",
      track: "video",
    }).then(function (clip) {
      if (!clip) return;
      showToast("Sent to the preview — it’s in the Preview panel now.");
      const panel = document.getElementById("previewPanelClips");
      if (panel && panel.scrollIntoView) panel.scrollIntoView({ block: "nearest" });
    });
  });
  if (saveDraftBtn) saveDraftBtn.addEventListener("click", function () {
    ensureProject().then(function (project) {
      if (!project) return;
      loadProjects();
      if (typeof loadLibrary === "function") loadLibrary();
      showToast("Saved as a draft — find it in Drafts in the left panel.");
    });
  });
  // Owner 2026-10-04: "Render / Export this timeline" on the video screen. The
  // backend already concatenates the timeline in timeline order (POST /api/video/export,
  // which is also where the plan's watermark is decided server-side); this button is
  // the missing control. Enabled whenever the project has clips, whether or not a clip
  // is currently on the viewer.
  function syncExportButton() {
    if (exportBtn) exportBtn.disabled = !(currentProject && projectDuration() > 0);
  }
  if (exportBtn) exportBtn.addEventListener("click", function () {
    if (!currentProject || projectDuration() <= 0) { showToast("Add a clip to the timeline first."); return; }
    const label = exportBtn.innerHTML;
    exportBtn.disabled = true;
    exportBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Rendering…';
    videoRequest("/api/video/export", { method: "POST", body: { project_id: currentProject.id, output_format: "mp4" } })
      .then(function (r) {
        exportBtn.disabled = false;
        exportBtn.innerHTML = label;
        syncExportButton();
        const url = r.ok && r.data && r.data.url;
        if (!url) { showToast(serverError(r) || "The render could not be produced."); return; }
        if (exportLink) { exportLink.href = url; exportLink.hidden = false; }
        showToast("Render ready — click “Open render” to view or download it.");
      })
      .catch(function () {
        exportBtn.disabled = false;
        exportBtn.innerHTML = label;
        syncExportButton();
        showToast("The render request failed.");
      });
  });
  // Both start disabled: an empty studio has no history, and the state is read
  // from the server the moment a project loads.
  syncHistoryButtons();

  // Scrubbing: moves the playhead, and (when media is loaded) seeks it. The
  // percent also drives where Split/Trim cut, so it must be the real position.
  timelineBar.addEventListener("click", function (e) {
    const rect = this.getBoundingClientRect();
    if (!rect.width) return;
    seekToPercent(((e.clientX - rect.left) / rect.width) * 100);
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === " " && !e.target.matches("input, textarea, button")) {
      e.preventDefault();
      playBtn.click();
    }
    if (e.key === "s" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      document.getElementById("saveBtn").click();
    }
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      document.getElementById("publishBtn").click();
    }
  });

  // ---- NEW PROJECT / IMPORT / VIEW ALL PROJECTS ----------------------------
  // All three were dead stubs that toasted as if the feature did not exist
  // (owner 2026-09-27: "import button did not work and new project button did not
  // work"). The machinery was already here — ensureProject(), loadProjects(),
  // addClipToProject(), and the "name this video" popup — so each button now
  // reaches it instead of claiming it is missing. searchBtn below was converted
  // the same way and is the pattern being followed.

  function startNewProject() {
    // Always POSTs a brand-new project (the route never reuses an existing one),
    // then makes it current and names it through the same popup every other piece
    // of work goes through, so a new project is saved to Projects like the rest.
    videoRequest("/api/video/project", { method: "POST", body: { name: "Untitled project" } })
      .then((r) => {
        if (!r.ok) { showToast(serverError(r)); return; }
        const project = (r.data && (r.data.project || r.data)) || null;
        if (!project || !project.id) { showToast("The server did not return a project."); return; }
        applyProject(project);
        loadProjects();
        showView("studio");
        openNameOverlay("");
      })
      .catch(() => showToast("Could not create a project — please try again."));
  }

  // "Import" means import your own media (studio-demo.js labels this button
  // "import your own media"). The file is POSTed to /api/video/upload, which now
  // writes it into the public media directory and returns a servable `url`, so the
  // imported clip actually plays in the editor. Previously that route returned a
  // `temp/video/...` path that nothing serves, which is why Import could not be
  // wired up without first fixing the route.
  function importOwnMedia(file, kind) {
    if (!file) return;
    // The editor already models `type:"image"` (image track + still preview), so an
    // imported image is a first-class clip, not a fake. `kind` comes from the
    // Import choice popover; default to video when unspecified.
    const importKind = kind === "image" ? "image" : "video";
    const form = new FormData();
    form.append("file", file, file.name);
    const headers = {};
    try {
      const t = localStorage.getItem("nibvok_token") || "";
      if (t) headers.Authorization = `Bearer ${t}`;
    } catch (e) {}
    showToast(`Importing ${file.name}…`);
    fetch(`${VIDEO_API}/upload`, { method: "POST", headers, body: form })
      .then((r) => r.json().then((d) => ({ ok: r.ok, d })).catch(() => ({ ok: false, d: {} })))
      .then(({ ok, d }) => {
        if (!ok || !d.success) { showToast(d.detail || d.error || "Import failed."); return null; }
        const url = d.url || d.filepath || "";
        if (!url) { showToast("The server did not return a playable location for that file."); return null; }
        return ensureProject().then((project) => {
          if (!project) return null;
          return videoRequest("/api/video/clip", {
            method: "POST",
            body: { project_id: project.id, name: file.name, path: url, duration: 0, type: importKind },
          }).then((r) => {
            if (!r.ok) { showToast(serverError(r)); return null; }
            return loadProject(project.id).then(() => {
              showView("studio");
              addActivity("Edit action", `Imported ${file.name}`, "");
              showToast(`Imported ${file.name} — it is in the timeline.`);
            });
          });
        });
      })
      .catch(() => showToast("Import failed — please try again."));
  }

  document.getElementById("newProjectBtn").addEventListener("click", startNewProject);
  // ---- IMPORT choice (image | video) ------------------------------------
  // Owner 2026-10-11: "Import button should accept images." Import now opens a
  // small choice popover; the picker itself still routes through the ONE
  // `pendingClipJob` dispatch, so no duplicated job state. An image lands on the
  // editor's real image track; a video lands on the video track — no fake landing.
  function closeImportChoice() {
    const menu = document.getElementById("importChoice");
    if (menu) menu.hidden = true;
  }
  function openImportChoice() {
    const menu = document.getElementById("importChoice");
    if (!menu) return;
    menu.hidden = false;
    const first = menu.querySelector("[data-import-kind]");
    if (first) first.focus();
    if (!menu.__wired) {
      menu.__wired = true;
      menu.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-import-kind]");
        if (!btn) return;
        const kind = btn.getAttribute("data-import-kind");
        closeImportChoice();
        startImport(kind);
      });
      document.addEventListener("click", (e) => {
        if (e.target.closest("#importChoice") || e.target.closest("#importBtn")) return;
        closeImportChoice();
      });
      document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeImportChoice(); });
    }
  }
  function startImport(kind) {
    pendingClipJob = (file) => importOwnMedia(file, kind);
    if (kind === "image") {
      const input = document.getElementById("imageFileInput");
      if (input) input.click(); else showToast("This browser did not provide a file picker.");
      return;
    }
    if (videoFileInput) videoFileInput.click();
    else showToast("This browser did not provide a file picker.");
  }
  document.getElementById("importBtn").addEventListener("click", () => {
    // A choice popover because Import now takes images as well as video. If the page
    // has no menu markup, fall back to the video picker (previous behaviour).
    if (document.getElementById("importChoice")) { openImportChoice(); return; }
    pendingClipJob = importOwnMedia;
    if (videoFileInput) videoFileInput.click();
    else showToast("This browser did not provide a file picker.");
  });

  // The image picker shares the same `pendingClipJob` dispatch as video — one
  // dispatcher, no duplicated job state.
  const imageFileInput = document.getElementById("imageFileInput");
  if (imageFileInput) {
    imageFileInput.addEventListener("change", function () {
      const file = this.files && this.files[0];
      this.value = "";
      if (!file) return;
      const job = pendingClipJob || ((f) => importOwnMedia(f, "image"));
      pendingClipJob = null;
      job(file, file.name);
    });
  }
  document.getElementById("viewAllProjects").addEventListener("click", () => {
    loadProjects(true);
    showToast("Showing all projects.");
  });
  document.getElementById("searchBtn").addEventListener("click", () => {
    // "Opens the gallery and runs a real search." The comment said gallery but the
    // body called jumpToStudio() (= showView("studio")), so the search field it
    // then tried to focus lives inside the HIDDEN #galleryTab - a hidden element
    // cannot take focus, and nothing visible happened. Show the gallery tab the
    // search field actually belongs to, then focus and run the search.
    showView("gallery");
    const box = document.getElementById("studioGallerySearch");
    if (!box) return;
    box.focus();
    if (box.value.trim()) runGallerySearch(box.value.trim());
  });
  // Neither has a backend: there is no notification store and no help centre
  // behind them. "No new notifications" was a fake success - it claimed an empty
  // inbox this page cannot see, and said the same thing no matter what. Say the
  // feature is not built and that nothing was spent, matching the studio's other
  // unbuilt-tool toasts.
  document.getElementById("notifyBtn").addEventListener("click", () => showToast("Notifications aren’t connected yet — no notification system is built for this account, so there is nothing to show. No tokens were used."));
  document.getElementById("helpBtn").addEventListener("click", () => { if (window.StudioHelp) window.StudioHelp.open(); else showToast("Help centre isn’t connected yet — no tokens were used."); });

  // Owner 2026-10-11: the description box beside Need help. Type a question and press
  // Enter to open the help centre with it prefilled and asked.
  (function () {
    const box = document.getElementById("helpQuickAsk");
    if (!box) return;
    box.addEventListener("keydown", function (e) {
      if (e.key !== "Enter") return;
      e.preventDefault();
      const text = (box.value || "").trim();
      if (!text) { box.focus(); return; }
      if (!window.StudioHelp) { showToast("Help centre isn’t connected yet — no tokens were used."); return; }
      window.StudioHelp.open();
      // The panel builds its textarea on open; fill + ask on the next tick.
      setTimeout(function () {
        const q = document.getElementById("shQ");
        if (!q) return;
        q.value = text;
        const ask = document.getElementById("shAsk");
        if (ask) ask.click();
      }, 40);
    });
  })();
  document.getElementById("zoomInBtn").addEventListener("click", function () {
    timelineZoom = Math.min(3, timelineZoom + 0.25);
    renderTimeline();
  });
  document.getElementById("zoomOutBtn").addEventListener("click", function () {
    timelineZoom = Math.max(0.5, timelineZoom - 0.25);
    renderTimeline();
  });
  // P1: the labeled timeline preview control (plays the whole sequence, no render).
  const previewTimelineBtn = document.getElementById("previewTimelineBtn");
  if (previewTimelineBtn) previewTimelineBtn.addEventListener("click", previewTimeline);
  // Owner 2026-10-11: the same preview control, placed in the labeled band at the
  // BOTTOM of the page (so the placement is visible). Same engine, one behavior.
  const previewTimelinePanelBtn = document.getElementById("previewTimelinePanelBtn");
  if (previewTimelinePanelBtn) previewTimelinePanelBtn.addEventListener("click", previewTimeline);

  // Owner 2026-10-11: let the user RE-SIZE (drag the divider) and SWAP sides between
  // the timeline and the preview, remembered per user. Editors want to give more room
  // to whichever they are working in.
  (function () {
    const split = document.querySelector(".tl-preview-split");
    if (!split) return;
    const tl = split.querySelector(".project-timeline");
    const handle = document.getElementById("tlSplitter");
    const swapBtn = document.getElementById("tlSwapBtn");
    const KEY = "nibvok_tl_split";
    let state = { timeline: 0.5, swapped: false };
    try {
      const s = JSON.parse(localStorage.getItem(KEY) || "");
      if (s && typeof s.timeline === "number") state = s;
    } catch (e) {}

    function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }
    function clamp(v) { return Math.min(0.85, Math.max(0.15, v)); }
    function apply() {
      if (!tl) return;
      split.classList.toggle("is-swapped", !!state.swapped);
      tl.style.flex = "0 0 " + (state.timeline * 100) + "%";
    }
    apply();

    function setFromClientX(clientX) {
      const rect = split.getBoundingClientRect();
      if (!rect.width) return;
      const x = (clientX - rect.left) / rect.width;
      state.timeline = clamp(state.swapped ? (1 - x) : x);
      apply();
    }
    if (handle) {
      handle.addEventListener("pointerdown", function (e) {
        e.preventDefault();
        try { handle.setPointerCapture(e.pointerId); } catch (er) {}
        const move = function (ev) { setFromClientX(ev.clientX); };
        const up = function () {
          handle.removeEventListener("pointermove", move);
          handle.removeEventListener("pointerup", up);
          save();
        };
        handle.addEventListener("pointermove", move);
        handle.addEventListener("pointerup", up);
      });
      // Keyboard: arrows nudge, Home/double-click resets to 50/50.
      handle.addEventListener("keydown", function (e) {
        const step = 0.04;
        if (e.key === "ArrowLeft") state.timeline = clamp(state.timeline - step);
        else if (e.key === "ArrowRight") state.timeline = clamp(state.timeline + step);
        else if (e.key === "Home") state.timeline = 0.5;
        else return;
        e.preventDefault(); apply(); save();
      });
      handle.addEventListener("dblclick", function () { state.timeline = 0.5; apply(); save(); });
    }
    if (swapBtn) {
      swapBtn.addEventListener("click", function () {
        state.swapped = !state.swapped; apply(); save();
        if (typeof showToast === "function") {
          showToast(state.swapped ? "Preview moved to the left." : "Preview moved to the right.");
        }
      });
    }
  })();

  // Owner 2026-10-11: the preview panel lists the timeline's clips. CLICK a clip (or DRAG
  // it up to the viewer) to open it in the ONE viewer for editing — the same select+load
  // path the timeline bars use, so there is a single source of behaviour.
  function openClipInViewer(clipId) {
    const chosen = projectClips().find((c) => String(c.id) === String(clipId));
    selectedClipId = String(clipId || "");
    if (typeof renderTimeline === "function") renderTimeline();
    if (!chosen) { showToast(`Selected clip ${clipId} — use Split, Trim or Delete.`); return; }
    const kind = clipKind(chosen);
    if (kind === "audio") {
      showToast(`“${chosen.name || chosen.id}” is audio — it plays with the project, it has no video screen.`);
      return;
    }
    const shown = loadPreviewMedia(clipUrl(chosen), kind);
    if (shown) {
      showToast(`Opened “${chosen.name || chosen.id}” in the viewer — edit with Split, Trim or Delete.`);
    } else {
      if (typeof showPreviewStill === "function") showPreviewStill("");
      showToast(`Selected “${chosen.name || chosen.id}”, but its file can’t play here.`);
    }
  }

  function renderPreviewPanelClips() {
    const host = document.getElementById("previewPanelClips");
    if (!host) return;
    const clips = (typeof projectClips === "function") ? projectClips() : [];
    if (!clips.length) {
      host.innerHTML = '<li class="pv-clip-empty">No clips yet — add media and they show here to open in the viewer.</li>';
      return;
    }
    host.innerHTML = clips.map((c) => {
      const kind = clipKind(c);
      const name = String(c.name || c.id || "clip").replace(/[<>&"]/g, "");
      const dur = Number(c.duration) || 0;
      const sel = String(c.id) === String(selectedClipId) ? " is-selected" : "";
      const icon = kind === "audio" ? "fa-music" : kind === "image" ? "fa-image" : kind === "text" ? "fa-font" : "fa-film";
      // Owner 2026-10-11: each row shows a SMALL SNIPPET of the actual video/image
      // (a real frame, not a timeline bar). Grabbed CLIENT-SIDE, never a server render.
      const thumbUrl = (typeof thumbSourceFor === "function") ? thumbSourceFor(c) : "";
      const mode = (typeof thumbModeFor === "function") ? thumbModeFor(c) : "";
      const thumb = thumbUrl
        ? '<span class="pv-clip-thumb" data-thumb-url="' + escapeAttr(thumbUrl) + '" data-thumb-mode="' + escapeAttr(mode) + '"><i class="fas ' + icon + '"></i></span>'
        : '<span class="pv-clip-thumb"><i class="fas ' + icon + '"></i></span>';
      return '<li class="pv-clip' + sel + '" data-clip="' + escapeAttr(c.id) + '" draggable="true"'
        + ' title="Click to open in the viewer, or drag it up to the viewer">'
        + thumb
        + '<span class="pv-clip-body"><span class="pv-clip-name">' + name + '</span>'
        + '<span class="pv-clip-dur">' + (dur ? dur.toFixed(1) + "s" : "") + '</span></span></li>';
    }).join("");
    hydratePreviewPanelThumbs(host);
  }

  // Fill each row's snippet: an image IS its own frame; a video gets a client-side
  // canvas grab (cached by URL, same helper the timeline filmstrip uses).
  function hydratePreviewPanelThumbs(host) {
    host.querySelectorAll(".pv-clip-thumb[data-thumb-url]").forEach((el) => {
      const url = el.getAttribute("data-thumb-url");
      const mode = el.getAttribute("data-thumb-mode");
      if (!url) return;
      const put = (src) => {
        if (!src || !el.isConnected) return;
        const img = document.createElement("img");
        img.alt = "";
        img.src = src;
        const old = el.querySelector("i");
        if (old) old.remove();
        el.appendChild(img);
      };
      if (mode === "direct" || /\.(png|jpe?g|webp|gif|avif)(\?|$)/i.test(url)) { put(url); return; }
      const cached = clipThumbCache.get(url);
      if (cached !== undefined) { put(cached); return; }
      if (clipThumbPending.has(url)) return;
      clipThumbPending.add(url);
      grabFrameDataUrl(url, 0.05).then((data) => {
        clipThumbPending.delete(url);
        clipThumbCache.set(url, data || "");
        if (data) {
          host.querySelectorAll('.pv-clip-thumb[data-thumb-url="' + url.replace(/"/g, '\\"') + '"]').forEach(put);
        }
      });
    });
  }

  (function () {
    const host = document.getElementById("previewPanelClips");
    if (host) {
      host.addEventListener("click", function (e) {
        const li = e.target.closest(".pv-clip");
        if (!li) return;
        openClipInViewer(li.getAttribute("data-clip"));
      });
      host.addEventListener("dragstart", function (e) {
        const li = e.target.closest(".pv-clip");
        if (!li) return;
        try { e.dataTransfer.setData("text/plain", li.getAttribute("data-clip")); e.dataTransfer.effectAllowed = "copy"; } catch (er) {}
      });
    }
    // Drop a dragged clip onto the viewer to open it there.
    const viewer = document.querySelector(".video-preview");
    if (viewer) {
      viewer.addEventListener("dragover", function (e) { e.preventDefault(); try { e.dataTransfer.dropEffect = "copy"; } catch (er) {} });
      viewer.addEventListener("drop", function (e) {
        e.preventDefault();
        let id = "";
        try { id = e.dataTransfer.getData("text/plain"); } catch (er) {}
        if (id) openClipInViewer(id);
      });
    }
  })();

  // Owner 2026-10-11: a tiny public hook so the "Made with the studio" showcase (a
  // separate inline script) can load a draft into THIS studio's ONE viewer.
  window.StudioUse = {
    openInViewer: function (url, kind) {
      if (!url) return;
      const k = kind === "image" ? "image" : "video";
      const ok = loadPreviewMedia(url, k);
      if (ok) {
        showToast("Loaded into the viewer — use Send to preview to add it.");
        const v = document.querySelector(".video-preview");
        if (v && v.scrollIntoView) v.scrollIntoView({ behavior: "smooth", block: "center" });
      } else {
        showToast("That file can’t play here.");
      }
    },
  };
  // P3: hover/scrub frame preview on the timeline bar.
  initTimelineHoverPreview();

  const GALLERY_API = (window.NIBVOK_API_BASE || window.location.origin) + "/api/gallery";
  const stripRow = document.getElementById("galleryStripRow");
  const studioGrid = document.getElementById("studioGalleryGrid");
  const studioFilters = document.getElementById("studioGalleryFilters");
  const studioSearch = document.getElementById("studioGallerySearch");
  let studioImages = [];
  let studioVideos = [];
  let studioCategory = "all";
  let studioMedia = "photos";
  let studioLoaded = false;
  let studioVideosLoaded = false;
  let studioVisible = 9;
  function jumpToStudio() {
    showView("studio");
  }

  // Stock media becomes a real clip in the real project. This used to push onto
  // an in-page array and drop a div on the timeline, so the clip existed only
  // until the next reload and no server ever knew about it.
  function useImageInProject(imageUrl, imageData) {
    addClipToProject({
      type: "image",
      url: imageUrl,
      duration: 5,
      name: `Image — ${imageData.photographer || "stock"}`,
      track: "video",
    }).then((clip) => {
      if (!clip) return;
      showToast("Image added to your project.");
      addActivity("Edit action", `Stock image by ${imageData.photographer || "unknown"}`, "");
      jumpToStudio();
    });
  }

  function useVideoInProject(videoUrl, videoData) {
    addClipToProject({
      type: "video",
      url: videoUrl,
      duration: Number(videoData.duration) || 8,
      name: `Stock — ${videoData.photographer || "clip"}`,
      track: "video",
    }).then((clip) => {
      if (!clip) return;
      showToast("Video added to your project.");
      addActivity("Edit action", `Stock video by ${videoData.photographer || "unknown"}`, "");
      jumpToStudio();
    });
  }

  // The gallery API has ONE media list: videos arrive inside `images` tagged
  // media_type "video". There is no `videos` key, and reading one is exactly what
  // left the Videos tab permanently empty.
  function mediaKind(item) {
    return String((item && item.media_type) || "photo").toLowerCase() === "video" ? "video" : "photo";
  }
  // Stable row id. API rows carry `image_id` and an int `id`; `video_id` only ever
  // existed on an older shape, and looking a video up by it silently found nothing.
  function mediaId(row) {
    return String((row && (row.image_id || row.id || row.video_id)) || "");
  }
  // Captions come from third-party metadata; escape before it reaches innerHTML.
  function escapeMediaText(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, (ch) => (
      { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]
    ));
  }

  // Owner 2026-09-23 (06:17): "when you click video to add the video viewer a message
  // pops up 'add to project to keep it' but i dont see an add to project button."
  //
  // The toast is shown by loadStockMediaIntoPreview(), which the stock strip and BOTH
  // libraries call - but the button the toast names was only rendered by the Stock
  // Gallery tab. One helper now wires the action for every stock surface, so the three
  // cannot drift apart again. The pool is passed in (the strip renders from the raw
  // payload, the libraries from their per-kind list) rather than looked up by id, which
  // is also what keeps a photo and a video from ever resolving to the same row.
  function wireStockAddButtons(container, rows) {
    container.querySelectorAll("[data-add-index]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        // The card behind this button loads the preview; without stopping here a single
        // click would both add the clip AND re-load it into the viewer.
        e.preventDefault();
        e.stopPropagation();
        const item = rows[Number(btn.getAttribute("data-add-index"))];
        if (!item) return;
        if (mediaKind(item) === "video") useVideoInProject(item.url, item);
        else useImageInProject(item.url || item.local_url || item.thumbnail, item);
      });
    });
  }

  function renderStrip(images) {
    if (!stripRow) return;
    if (!images.length) {
      stripRow.innerHTML = "<p class='gallery-strip-empty'>No stock media yet.</p>";
      return;
    }
    // Caption is kept on ONE line of all-inline markup so whitespace collapsing
    // cannot eat the separator. The old version interpolated two expressions around
    // a bare ` · ` across line breaks, which rendered as a flattened "Travel · Pixaba".
    //
    // These cards had NO click handler, which is why clicking a stock item did
    // nothing at all. Each one now loads its media onto the video screen.
    stripRow.innerHTML = images.slice(0, 8).map((img, index) => `
      <article class="gallery-strip-card" data-strip-index="${index}">
        <div class="gallery-strip-tile" role="button" tabindex="0"
          title="Load ${escapeMediaText(mediaKind(img) === "video" ? "this video" : "this photo")} into the preview">
          <img src="${escapeMediaText(img.thumbnail || img.url || "")}" alt="${escapeMediaText(`${img.category || "Stock media"} by ${img.photographer || "unknown"}`)}">
          <span class="gallery-strip-caption"><b>${escapeMediaText(img.category || "Stock")}</b> · ${escapeMediaText(img.photographer || "Unknown")}</span>
        </div>
        <button type="button" class="gallery-strip-add" data-add-index="${index}" data-kind="${mediaKind(img)}">Add to project</button>
      </article>
    `).join("");

    const stripItems = images.slice(0, 8);
    // Clicking the card opens the preview - EXCEPT on the Add-to-project button, which
    // has its own handler. The card carries no role/tabindex because it now contains a
    // real <button>; the tile is the keyboard target instead (a role="button" wrapper
    // around a <button> is invalid and would announce the action twice).
    stripRow.querySelectorAll(".gallery-strip-card").forEach((card) => {
      const item = stripItems[Number(card.getAttribute("data-strip-index"))];
      if (!item) return;
      const open = () => loadStockMediaIntoPreview(item);
      card.addEventListener("click", (e) => {
        if (e.target.closest("[data-add-index]")) return;
        open();
      });
      const tile = card.querySelector(".gallery-strip-tile");
      if (tile) {
        tile.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); }
        });
      }
    });
    wireStockAddButtons(stripRow, stripItems);
  }

  // Clicking stock media shows it on the video screen. A video goes into the
  // real <video> element so the controls and the timeline slider work; a photo
  // goes on the poster layer, because a <video> cannot render a still.
  function loadStockMediaIntoPreview(item) {
    const kind = mediaKind(item);
    const src = kind === "video" ? (item.url || "") : (item.url || item.local_url || item.thumbnail || "");
    if (!src) { showToast("That stock item has no file to load."); return; }
    // A stock video row already carries a real thumbnail URL, so it is passed as the
    // held poster: the stage shows a picture immediately instead of an empty box while
    // the MP4 streams.
    const posterHint = kind === "video" ? (item.thumbnail || "") : "";
    if (!loadPreviewMedia(src, kind === "video" ? "video" : "image", posterHint)) return;
    const label = item.photographer ? ` by ${item.photographer}` : "";
    showToast(kind === "video"
      ? `Stock video${label} loaded — use Add to project to keep it.`
      : `Stock photo${label} loaded — photos show as a still (no timeline to scrub).`);
  }

  function renderStudioGallery() {
    if (!studioGrid) return;
    const q = (studioSearch && studioSearch.value || "").trim().toLowerCase();
    const pool = studioMedia === "videos" ? studioVideos : studioImages;
    const rows = pool.filter((item) => {
      if (mediaKind(item) !== (studioMedia === "videos" ? "video" : "photo")) return false;
      if (studioCategory !== "all" && String(item.category).toLowerCase() !== studioCategory.toLowerCase()) return false;
      if (!q) return true;
      return `${item.tags || ""} ${item.photographer || ""} ${item.category || ""}`.toLowerCase().includes(q);
    });
    if (!rows.length) {
      studioGrid.innerHTML = `<p class='gallery-strip-empty'>No ${studioMedia === "videos" ? "stock videos" : "stock photos"} match that filter.</p>`;
      const moreEmpty = document.getElementById("studioLoadMore");
      if (moreEmpty) moreEmpty.hidden = true;
      return;
    }
    const slice = rows.slice(0, studioVisible);
    const moreBtn = document.getElementById("studioLoadMore");
    if (moreBtn) moreBtn.hidden = slice.length >= rows.length;
    studioGrid.innerHTML = slice.map((item) => {
      const id = mediaId(item);
      const kind = mediaKind(item);
      const duration = item.duration ? ` · ${Number(item.duration) || 0}s` : "";
      const alt = `${item.category || "Media"} by ${item.photographer || "unknown"}`;
      // A video row's `url` is an mp4 — putting that in <img> is the broken tile the
      // owner saw. Photos keep the plain <img> they already had.
      if (kind === "video") {
        const poster = item.thumbnail || "";
        const posterTag = poster
          ? `<img class="video-poster" src="${escapeMediaText(poster)}" alt="${escapeMediaText(alt)}">`
          : `<div class="video-poster video-poster-fallback" role="img" aria-label="${escapeMediaText(alt)}" style="aspect-ratio:4/3;display:flex;align-items:center;justify-content:center;background:var(--gray-light);color:var(--gray);font-size:.75rem"><span>Preview unavailable</span></div>`;
        return `
      <article class="studio-gallery-card video-card">
        <div class="video-thumb" style="position:relative;display:block">
          ${posterTag}
          <span class="play-badge" aria-hidden="true" style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:42px;height:42px;border-radius:50%;background:rgba(0,0,0,.55);color:#fff;display:flex;align-items:center;justify-content:center;font-size:.9rem;pointer-events:none">▶</span>
          ${item.duration ? `<span class="video-duration" style="position:absolute;right:6px;bottom:6px;background:rgba(0,0,0,.7);color:#fff;border-radius:6px;padding:2px 6px;font-size:.7rem;font-weight:600">${Number(item.duration) || 0}s</span>` : ""}
        </div>
        <div class="meta">
          <div class="cat">${escapeMediaText(item.category || "")} · video${duration}</div>
          <div class="who">${escapeMediaText(item.photographer || "Unknown")}</div>
          <button type="button" data-add="${escapeMediaText(id)}" data-kind="video">Add to project</button>
        </div>
      </article>`;
      }
      return `
      <article class="studio-gallery-card">
        <img src="${escapeMediaText(item.thumbnail || item.url || "")}" alt="${escapeMediaText(alt)}">
        <div class="meta">
          <div class="cat">${escapeMediaText(item.category || "")}${duration}</div>
          <div class="who">${escapeMediaText(item.photographer || "Unknown")}</div>
          <button type="button" data-add="${escapeMediaText(id)}" data-kind="image">Add to project</button>
        </div>
      </article>`;
    }).join("");
    studioGrid.querySelectorAll("[data-add]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-add");
        const kind = btn.getAttribute("data-kind");
        if (kind === "video") {
          const video = studioVideos.find((row) => mediaId(row) === id);
          if (video) useVideoInProject(video.url, video);
          return;
        }
        const img = studioImages.find((row) => mediaId(row) === id);
        if (!img) return;
        useImageInProject(img.url || img.local_url || img.thumbnail, img);
      });
    });
    studioGrid.querySelectorAll(".studio-gallery-card").forEach((card) => {
      card.addEventListener("click", (e) => {
        if (e.target.closest("[data-add]")) return;
        const btn = card.querySelector("[data-add]");
        if (btn) btn.click();
      });
    });
  }

  function renderStudioFilters() {
    if (!studioFilters) return;
    const wanted = studioMedia === "videos" ? "video" : "photo";
    // Categories present in the CURRENT media type, not the raw pool: the Videos tab
    // used to offer only ['All'] while the clips spanned six real categories.
    const pool = (studioMedia === "videos" ? studioVideos : studioImages)
      .filter((img) => mediaKind(img) === wanted);
    const cats = Array.from(new Set(pool.map((img) => img.category).filter(Boolean)));
    if (studioCategory !== "all" && !cats.some((c) => c.toLowerCase() === studioCategory.toLowerCase())) {
      studioCategory = "all";
    }
    studioFilters.innerHTML = [`<button class="filter-btn ${studioCategory === "all" ? "active" : ""}" data-cat="all">All</button>`]
      .concat(cats.map((c) => `<button class="filter-btn ${studioCategory === c ? "active" : ""}" data-cat="${escapeMediaText(c)}">${escapeMediaText(c)}</button>`))
      .join("");
    studioFilters.querySelectorAll(".filter-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        studioCategory = btn.dataset.cat;
        studioVisible = 9;
        renderStudioFilters();
        renderStudioGallery();
      });
    });
  }

  function applyLiveBundle(data) {
    const rows = data.images || [];
    studioImages = rows.filter((row) => mediaKind(row) === "photo");
    studioVideos = rows.filter((row) => mediaKind(row) === "video");
    studioLoaded = true;
    studioVideosLoaded = true;
    renderStudioFilters();
    renderStudioGallery();
  }

  // Real server-side search. /api/gallery?q= matches tags/photographer/category across
  // the WHOLE library, whereas the in-page filter only ever sees what has been loaded.
  // Debounced so typing does not fire a request per keystroke.
  let searchTimer = null;
  function runGallerySearch(q) {
    q = (q || "").trim();
    if (!q) {
      studioVisible = 9;
      renderStudioGallery();
      return;
    }
    const kind = studioMedia === "videos" ? "video" : "photo";
    studioGrid.innerHTML = "<p class='gallery-strip-empty'>Searching…</p>";
    fetch(`${GALLERY_API}?q=${encodeURIComponent(q)}&media_type=${kind}&limit=60`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("search"))))
      .then((data) => {
        const items = (data.images || []).filter((row) => mediaKind(row) === kind);
        if (studioMedia === "videos") studioVideos = items;
        else studioImages = items;
        studioCategory = "all";
        studioVisible = 60;
        renderStudioFilters();
        renderStudioGallery();
        showToast(items.length ? `${items.length} result${items.length === 1 ? "" : "s"} for “${q}”`
                               : `No media matches “${q}”`);
      })
      .catch(() => showToast("Search failed — please try again."));
  }

  function loadStudioGallery() {
    if (studioMedia === "videos" && studioVideosLoaded) {
      renderStudioFilters();
      renderStudioGallery();
      return;
    }
    if (studioMedia !== "videos" && studioLoaded) {
      renderStudioFilters();
      renderStudioGallery();
      return;
    }
    studioGrid.innerHTML = "<p class='gallery-strip-empty'>Loading media…</p>";
    // `media_type` is what actually separates the tabs; the response is always `images`.
    // limit=200 is the API ceiling: without it the photos tab silently truncated the
    // library (108 photos, 60 returned) and the rest were unreachable from the grid.
    const endpoint = studioMedia === "videos" ? `${GALLERY_API}?media_type=video&limit=200` : `${GALLERY_API}?media_type=photo&limit=200`;
    fetch(endpoint)
      .then((r) => {
        if (!r.ok) throw new Error("api");
        return r.json();
      })
      .then((data) => {
        const rows = (data.images || []).filter((row) => mediaKind(row) === (studioMedia === "videos" ? "video" : "photo"));
        if (studioMedia === "videos") {
          studioVideos = rows;
          studioVideosLoaded = true;
        } else {
          studioImages = rows;
          studioLoaded = true;
        }
        renderStudioFilters();
        renderStudioGallery();
      })
      .catch(() => {
        fetch(`${GALLERY_API}?limit=60`)
          .then((r) => (r.ok ? r.json() : Promise.reject()))
          .then(applyLiveBundle)
          .catch(() => {
            studioGrid.innerHTML = "<p class='gallery-strip-empty'>Stock gallery unavailable.</p>";
          });
      });
  }

  if (studioSearch) {
    studioSearch.addEventListener("input", () => {
      clearTimeout(searchTimer);
      const q = studioSearch.value.trim();
      searchTimer = setTimeout(() => {
        if (q.length >= 2) runGallerySearch(q);
        else { studioVisible = 9; renderStudioGallery(); }
      }, 250);
    });
    studioSearch.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        clearTimeout(searchTimer);
        runGallerySearch(studioSearch.value);
      }
    });
  }
  const studioLoadMore = document.getElementById("studioLoadMore");
  if (studioLoadMore) {
    studioLoadMore.addEventListener("click", () => {
      studioVisible += 9;
      renderStudioGallery();
    });
  }
  const mediaToggle = document.getElementById("studioMediaToggle");
  if (mediaToggle) {
    mediaToggle.querySelectorAll("[data-media]").forEach((btn) => {
      btn.addEventListener("click", () => {
        studioMedia = btn.dataset.media;
        studioCategory = "all";
        studioVisible = 9;
        mediaToggle.querySelectorAll("[data-media]").forEach((el) => el.classList.toggle("active", el === btn));
        loadStudioGallery();
      });
    });
  }

  fetch(`${GALLERY_API}?limit=8`)
    .then((r) => {
      if (!r.ok) throw new Error("gallery api");
      return r.json();
    })
    .then((data) => renderStrip(data.images || []))
    .catch(() => {
      fetch(`${GALLERY_API}?limit=8`)
        .then((r) => (r.ok ? r.json() : Promise.reject()))
        .then((data) => {
          const pool = data.images || [];
          const shuffled = pool.slice().sort(() => Math.random() - 0.5);
          renderStrip(shuffled);
        })
        .catch(() => {
          if (stripRow) stripRow.innerHTML = "<p class='gallery-strip-empty'>Stock library unavailable.</p>";
        });
    });

  // ---------------------------------------------------------------
  // THE TWO STOCK LIBRARIES: #videoLibrary and #photoLibrary.
  // Both sections existed in the markup with empty containers and nothing ever
  // rendered into them, so the page showed two headings over two voids. Both are
  // fed by the SAME /api/gallery payload the strip already uses and split with
  // mediaKind(), so a video can never appear in the photo library and a video's
  // tile uses its poster - an <img> pointed at an mp4 is the broken tile the
  // owner saw. Clicking a card runs the same loadStockMediaIntoPreview() the
  // strip cards use, so this is not another dead-click surface.
  // ---------------------------------------------------------------
  const videoLibraryEl = document.getElementById("videoLibrary");
  const photoLibraryEl = document.getElementById("photoLibrary");
  let stockLibrariesLoaded = false;

  // Owner 2026-09-20: a search box per library, on top of the row. The full row
  // set per kind is kept so typing re-filters from the complete list rather than
  // from what is already on screen (which would make a term unfindable once a
  // narrower one had been typed).
  const librarySearchEls = {
    video: document.getElementById("videoLibrarySearch"),
    photo: document.getElementById("photoLibrarySearch"),
  };
  const libraryItems = { video: [], photo: [] };
  const libraryTerms = { video: "", photo: "" };

  function filterLibraryItems(kind, term) {
    const q = (term || "").trim().toLowerCase();
    if (!q) return libraryItems[kind];
    // Match the same fields the caption renders (category + photographer).
    return libraryItems[kind].filter((item) => {
      const haystack = `${item.category || ""} ${item.photographer || ""}`.toLowerCase();
      return haystack.includes(q);
    });
  }

  function applyLibrarySearch(kind) {
    const container = kind === "video" ? videoLibraryEl : photoLibraryEl;
    if (!container) return;
    const matches = filterLibraryItems(kind, libraryTerms[kind]);
    if (!matches.length && libraryTerms[kind].trim()) {
      // A search with no hits says so; it must not look like an empty library.
      container.innerHTML =
        `<p class="gallery-strip-empty">No stock ${kind === "video" ? "videos" : "photos"} match “${escapeMediaText(libraryTerms[kind].trim())}”.</p>`;
      return;
    }
    renderMediaLibrary(container, matches, kind);
  }

  function mediaLibraryCard(item, kind, index) {
    const alt = `${item.category || "Stock media"} by ${item.photographer || "unknown"}`;
    const caption = `${escapeMediaText(item.category || "Stock")} · ${escapeMediaText(item.photographer || "Unknown")}`;
    const tile = kind === "video"
      ? (item.thumbnail
          ? `<img src="${escapeMediaText(item.thumbnail)}" alt="${escapeMediaText(alt)}" loading="lazy" decoding="async">`
          : `<span class="media-card-fallback" role="img" aria-label="${escapeMediaText(alt)}">Preview unavailable</span>`)
      : `<img src="${escapeMediaText(item.thumbnail || item.url || "")}" alt="${escapeMediaText(alt)}" loading="lazy" decoding="async">`;
    const badges = kind === "video"
      ? `<span class="media-card-play" aria-hidden="true">▶</span>${item.duration ? `<span class="media-card-duration">${Number(item.duration) || 0}s</span>` : ""}`
      : "";
    return `
      <article class="media-library-card${kind === "video" ? " video-card" : ""}" data-library-kind="${kind}">
        <span class="media-card-tile" role="button" tabindex="0"
          title="Load ${kind === "video" ? "this video" : "this photo"} into the preview">${tile}${badges}</span>
        <span class="media-card-caption">${caption}</span>
        <button type="button" class="media-card-add" data-add-index="${index}" data-kind="${kind}">Add to project</button>
      </article>`;
  }

  function renderMediaLibrary(container, items, kind) {
    if (!container) return;
    const rows = items.filter((item) => mediaKind(item) === kind);
    if (!rows.length) {
      // Honest empty state: a plain sentence, never a fake card and never a
      // spinner that would still be spinning on the next reload.
      container.innerHTML = `<p class="gallery-strip-empty">No stock ${kind === "video" ? "videos" : "photos"} in the library yet.</p>`;
      return;
    }
    container.innerHTML = rows.map((item, index) => mediaLibraryCard(item, kind, index)).join("");
    // Same shape as the strip: the card opens the preview except on the button, and the
    // tile is the keyboard target (the card holds a real <button> now).
    container.querySelectorAll(".media-library-card").forEach((card, index) => {
      const row = rows[index];
      if (!row) return;
      const open = () => loadStockMediaIntoPreview(row);
      card.addEventListener("click", (e) => {
        if (e.target.closest("[data-add-index]")) return;
        open();
      });
      const tile = card.querySelector(".media-card-tile");
      if (tile) {
        tile.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); }
        });
      }
    });
    wireStockAddButtons(container, rows);
  }

  function loadStockLibraries() {
    if (stockLibrariesLoaded) return;
    // limit=200 is the API ceiling and the whole library is 155 rows
    // (108 photos + 47 videos), so neither library is truncated.
    fetch(`${GALLERY_API}?limit=200`)
      .then((r) => {
        if (!r.ok) throw new Error("gallery api");
        return r.json();
      })
      .then((data) => {
        stockLibrariesLoaded = true;
        const rows = data.images || [];
        // Keep the complete list per kind, then render through the filter so a
        // search typed before the data arrived is honoured on first paint.
        libraryItems.video = rows.filter((item) => mediaKind(item) === "video");
        libraryItems.photo = rows.filter((item) => mediaKind(item) === "photo");
        applyLibrarySearch("video");
        applyLibrarySearch("photo");
      })
      .catch(() => {
        const msg = "<p class='gallery-strip-empty'>Stock library unavailable.</p>";
        if (videoLibraryEl) videoLibraryEl.innerHTML = msg;
        if (photoLibraryEl) photoLibraryEl.innerHTML = msg;
      });
  }
  loadStockLibraries();

  // Wire each library's search box. `input` (not `change`) so the row narrows as
  // the operator types.
  Object.keys(librarySearchEls).forEach((kind) => {
    const el = librarySearchEls[kind];
    if (!el) return;
    el.addEventListener("input", () => {
      libraryTerms[kind] = el.value;
      applyLibrarySearch(kind);
    });
  });

  // ---------------------------------------------------------------
  // Stock media on the DASHBOARD (#dashStock) is fed by /api/creator/dashboard's
  // `stock` array, not by this page. That endpoint orders by usage_count then id,
  // so the 8 lowest ids (all seed photos) always win and videos can never appear.
  // app/routes/creator.py is not ours to edit: the mix fix is reported instead.
  // ---------------------------------------------------------------

  // ---------------------------------------------------------------
  // AI VIDEO GENERATOR (async: start, then poll)
  // ---------------------------------------------------------------
  // Why two calls: a real render takes 2-3 minutes. Holding one request open for
  // that long is what made the Studio look dead - nginx's 60s proxy read timeout
  // cut the connection, so the customer got a gateway error while the token had
  // already been spent and the finished clip was discarded. Generation now
  // enqueues and returns a job id, and the wait below is driven by the server's
  // own state, so it shows real progress instead of nothing.
  const GENERATE_START = `${API_BASE}/api/ai/generate/start`;
  const generateBtn = document.getElementById("aiGenerateBtn");
  const progressBox = document.getElementById("aiGenProgress");
  const statusLine = document.getElementById("aiGenStatus");
  const hintLine = document.getElementById("aiGenHint");
  const barFill = document.getElementById("aiGenBarFill");
  const resultBox = document.getElementById("aiGenResult");
  const stopBtn = document.getElementById("aiGenStopBtn");
  const modelSelect = document.getElementById("aiModel");
  let pollTimer = null;
  let activeJobId = "";

  function setProgress(percent, message, hint) {
    if (progressBox) progressBox.hidden = false;
    if (barFill) barFill.style.width = `${Math.max(2, Math.min(100, percent))}%`;
    if (statusLine) statusLine.textContent = message;
    if (hintLine) hintLine.textContent = hint || "";
  }

  function stopPolling() {
    if (pollTimer) { clearInterval(pollTimer); pollTimer = null; }
  }

  // The progress panel is for work IN FLIGHT. Leaving it painted after the job ends
  // was not cosmetic: nibvok-topbar.js treats a PAINTED #aiGenProgress as "busy", so the
  // walking "AI is working on your video" mascot had no off switch and kept going after
  // the video was ready (owner 2026-09-23: "the ai is working on your video logo kept
  // going and would not go away"). Measured on the real page: box shown => overlay on,
  // box hidden => overlay off, and nothing in studio.js ever set `hidden`.
  //
  // Every terminal path now closes it. The OUTCOME moves to the result box, which the
  // mascot does NOT watch, so the message survives the panel going away.
  function endProgress() {
    stopPolling();
    setGenerating(false);
    if (progressBox) progressBox.hidden = true;
  }

  function showOutcome(message, ok) {
    if (!resultBox) return;
    resultBox.hidden = false;
    resultBox.innerHTML = "";
    const line = document.createElement("p");
    line.className = ok ? "ai-gen-done" : "ai-gen-done ai-gen-failed";
    const icon = document.createElement("i");
    icon.className = ok ? "fas fa-circle-check" : "fas fa-triangle-exclamation";
    line.appendChild(icon);
    // A text node, not innerHTML: the server's error string is not markup.
    line.appendChild(document.createTextNode(` ${message}`));
    resultBox.appendChild(line);
  }

  function setGenerating(on) {
    if (generateBtn) {
      generateBtn.disabled = on;
      generateBtn.innerHTML = on
        ? '<i class="fas fa-spinner fa-spin"></i> Generating…'
        : '<i class="fas fa-wand-magic-sparkles"></i> Generate video';
    }
  }

  // The model list and prices come from the server, so the shop window can never
  // disagree with what will actually be charged.
  // The models endpoint carries the real token figure per model (token(s) per
  // video, or per second for the per_second models). Show it beside the model so
  // the pill reads a number instead of a dash, and keep it in step with the
  // selection and the chosen length.
  const modelCostEl = document.getElementById("aiModelCost");
  const framesSelect = document.getElementById("aiFrames");
  let modelsByKey = {};

  function updateModelCost() {
    if (!modelCostEl) return;
    const m = modelsByKey[(modelSelect && modelSelect.value) || ""];
    if (!m || m.tokens_needed == null) { modelCostEl.textContent = "—"; return; }
    const n = m.tokens_needed;
    if (m.cost_type === "per_second") {
      const frames = Number((framesSelect && framesSelect.value) || 120) || 120;
      const seconds = Math.max(1, Math.round(frames / 24));
      modelCostEl.textContent = `${n} token(s)/sec · ~${n * seconds} for ${seconds}s`;
    } else {
      modelCostEl.textContent = `${n} token(s)`;
    }
  }

  function loadModels() {
    if (!modelSelect) return;
    fetch(`${API_BASE}/api/ai/models`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("models"))))
      .then((models) => {
        const keys = Object.keys(models || {});
        if (!keys.length) return;
        modelsByKey = models || {};
        modelSelect.innerHTML = keys.map((key) => {
          const m = models[key];
          const price = m.creator_price != null ? ` — ${m.tokens_needed} token(s)` : "";
          // Availability is the SERVER's verdict, carried on this payload. A model
          // that cannot render is offered as a DISABLED option naming the reason,
          // rather than a normal choice that only fails after the creator has
          // committed to a render. The client keeps no list of its own.
          if (m.available === false) {
            const why = m.unavailable_reason ? ` — ${m.unavailable_reason}` : " — currently unavailable";
            return `<option value="${key}" disabled>${m.name || key}${why}</option>`;
          }
          return `<option value="${key}">${m.name || key}${price}</option>`;
        }).join("");
        // Default to the human-capable model, not the cheapest teaser: the
        // cheap LTX tier warps people badly (owner report 2026-09-19). A real
        // render here is paid, so it should start from a model that can draw a
        // person. LTX stays selectable for anyone who wants the cheap teaser.
        if (models.kling_standard) modelSelect.value = "kling_standard";
        else if (models.ltx_video) modelSelect.value = "ltx_video";
        updateModelCost();
      })
      .catch(() => {});
  }

  /* ---- model explainer overlay (owner 2026-09-22) ----------------------
     Opened by the "Model" pill above the select. Everything shown is read from
     the same /api/ai/models payload that produces the price pill, so the overlay
     and the price can never disagree about what a render costs. */
  const modelInfoBtn = document.getElementById("aiModelInfoBtn");
  const modelOverlay = document.getElementById("modelOverlay");
  const modelOverlayList = document.getElementById("modelOverlayList");
  const modelOverlayClose = document.getElementById("modelOverlayClose");
  const modelOverlayFoot = document.getElementById("modelOverlayFoot");

  /* Owner 2026-09-23: "the description box should be an overly when typing the
     video the user wants." The generator's #aiPrompt is `readonly` and acts as a
     BUTTON: clicking it opens this panel, which holds the real textarea. The prompt
     is handed over and handed back, so every existing reader of #aiPrompt.value
     (startGenerate, the B-roll toast's focus target) keeps working untouched. */
  const promptOverlay = document.getElementById("promptOverlay");
  const promptOverlayInput = document.getElementById("promptOverlayInput");
  const promptOverlayClose = document.getElementById("promptOverlayClose");
  const promptOverlaySave = document.getElementById("promptOverlaySave");
  const promptOverlayCancel = document.getElementById("promptOverlayCancel");

  function openPromptOverlay() {
    if (!promptOverlay) return;
    const box = document.getElementById("aiPrompt");
    if (promptOverlayInput) promptOverlayInput.value = (box && box.value) || "";
    promptOverlay.hidden = false;
    if (promptOverlayInput) promptOverlayInput.focus();
  }

  // `commit` is the difference between "Use this prompt" and Cancel/dismiss: only a
  // deliberate save writes the text back into the box the generator reads.
  function closePromptOverlay(commit) {
    if (!promptOverlay) return;
    const box = document.getElementById("aiPrompt");
    if (commit && box && promptOverlayInput) box.value = promptOverlayInput.value;
    promptOverlay.hidden = true;
  }

  //: What each model is actually good for, in plain words. Grounded in the repo's
  //: own findings rather than marketing copy: ltx_video is the cheap teaser and is
  //: the weakest at drawing people (see the DEFAULT_RENDER_MODEL comment in
  //: app/ai/fal_client.py, from the owner's 2026-09-19 report); kling_standard is
  //: DEFAULT_RENDER_MODEL precisely because it can draw a person. Resolution and
  //: price are NOT hardcoded - they come from the payload.
  const MODEL_NOTES = {
    ltx_video: "Cheapest, charged as a flat price per video. Quick for drafts and ideas, but it is the weakest model here at drawing people - treat it as a preview, not a finished hero shot.",
    kling_standard: "The default. Priced per second. Chosen because it draws people and camera motion far more reliably than the cheap tier.",
    veo_fast: "The highest resolution on offer, priced per second, so it costs the most per clip. Best kept for the shots that matter most.",
    kling_standard_i2v: "Animates a still image you supply instead of starting from text alone.",
    veo_fast_i2v: "Animates a still image you supply, at the higher resolution.",
  };

  //: Why an unavailable model cannot render is the SERVER's string
  //: (`unavailable_reason` on /api/ai/models, from fal_client.UNAVAILABLE_MODELS),
  //: not a sentence kept here - a client-side copy is what let the picker and the
  //: truth disagree in the first place.

  function modelFacts(m) {
    const tokens = m.tokens_needed;
    let line = "";
    if (tokens != null) {
      line = m.cost_type === "per_second" ? `${tokens} token(s)/second` : `${tokens} token(s)/video`;
    }
    const price = m.card && m.card.creator_price;
    return price ? (line ? `${line} \u00b7 ${price}` : price) : line;
  }

  function renderModelOverlay() {
    if (!modelOverlayList) return;
    const keys = Object.keys(modelsByKey || {});
    if (!keys.length) {
      modelOverlayList.innerHTML = '<p class="model-row-note">Model details are still loading. Try again in a moment.</p>';
      return;
    }
    const escHtml = (t) => String(t == null ? "" : t)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
    modelOverlayList.innerHTML = keys.map((key) => {
      const m = modelsByKey[key] || {};
      // The server says whether this model can render; the client no longer keeps
      // its own list (see fal_client.UNAVAILABLE_MODELS and /api/ai/models).
      const unavailable = m.available === false;
      const note = MODEL_NOTES[key] || "";
      const meta = [
        m.resolution || "",
        m.cost_type === "per_second" ? "priced per second" : "flat price per video",
      ].filter(Boolean).join(" \u00b7 ");
      return `<div class="model-row${unavailable ? " is-unavailable" : ""}">`
        + '<div class="model-row-head">'
        + `<span class="model-row-name">${escHtml(m.name || key)}</span>`
        + `<span class="model-row-tokens">${escHtml(modelFacts(m))}</span>`
        + "</div>"
        + `<div class="model-row-meta">${escHtml(meta)}</div>`
        + (note ? `<p class="model-row-note">${escHtml(note)}</p>` : "")
        + (unavailable
          ? `<span class="model-row-flag">Currently unavailable \u2014 ${escHtml(m.unavailable_reason || "no working endpoint")}</span>`
          : "")
        + "</div>";
    }).join("");
  }

  if (modelOverlayFoot) {
    // Every video endpoint is called with `generate_audio: False` (see
    // app/ai/fal_client.py), so the model returns a silent clip and sound is added
    // afterwards by the pipeline's own voiceover stage.
    modelOverlayFoot.textContent = "These models render silent video. Sound is added afterwards by NIBVOK's own voiceover stage, which is why a clip is priced on its length alone.";
  }

  function openModelOverlay() {
    if (!modelOverlay) return;
    renderModelOverlay();
    modelOverlay.hidden = false;
    if (modelOverlayClose) modelOverlayClose.focus();
  }
  function closeModelOverlay() {
    if (modelOverlay) modelOverlay.hidden = true;
  }
  // Owner 2026-10-10: the Model pill now expands the model info INLINE (in place)
  // instead of opening a full-screen pop-out, so the click TOGGLES it. The old
  // hover-to-open behaviour is dropped with it (a hover toggle fights a click).
  function toggleModelInline() {
    if (!modelOverlay) return;
    if (modelOverlay.hidden) openModelOverlay();
    else closeModelOverlay();
    if (modelInfoBtn) modelInfoBtn.setAttribute("aria-expanded", modelOverlay.hidden ? "false" : "true");
  }
  if (modelInfoBtn) modelInfoBtn.addEventListener("click", toggleModelInline);
  if (modelOverlayClose) modelOverlayClose.addEventListener("click", closeModelOverlay);

  // The description box is a readonly textarea used as a button; `focus()` alone
  // would open the on-screen keyboard on touch and do nothing else, so the click
  // opens the overlay and hands focus to the real input inside it.
  const promptBox = document.getElementById("aiPrompt");
  if (promptBox) {
    promptBox.addEventListener("click", openPromptOverlay);
    promptBox.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openPromptOverlay(); }
    });
  }
  if (promptOverlaySave) promptOverlaySave.addEventListener("click", () => closePromptOverlay(true));
  if (promptOverlayCancel) promptOverlayCancel.addEventListener("click", () => closePromptOverlay(false));
  if (promptOverlayClose) promptOverlayClose.addEventListener("click", () => closePromptOverlay(false));
  if (promptOverlay) {
    // Click the dimmed backdrop (never the card) to dismiss, same as the model one.
    promptOverlay.addEventListener("click", (e) => {
      if (e.target === promptOverlay) closePromptOverlay(false);
    });
  }
  // (The old click-the-backdrop-to-dismiss handler is gone: the model panel is now
  //  inline, so there is no dimmed backdrop. The X button and Escape still close it.)
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (promptOverlay && !promptOverlay.hidden) { closePromptOverlay(false); return; }
    if (modelOverlay && !modelOverlay.hidden) closeModelOverlay();
  });

  if (modelSelect) modelSelect.addEventListener("change", updateModelCost);
  if (framesSelect) framesSelect.addEventListener("change", updateModelCost);

  // Owner 2026-09-25: "when a video is created or uploaded, why the video time clip
  // loaded below automatically to start editing music and text." A finished render
  // now lands on the timeline BY ITSELF rather than waiting for a click, so the
  // music and text tools are usable the moment the render finishes.
  //
  // The length is read back off the media, not assumed: the per-second models snap a
  // request UP to their nearest allowed duration, so a "7 second" request can come
  // back as 8s (veo) or 10s (kling). A bar drawn at the requested 7 would not match
  // the clip in the preview.
  let autoClipTimer = null;

  // What the user actually asked for - the fallback when the real duration cannot be
  // read (the fal CDN can refuse the element, in which case `loadedmetadata` never
  // fires but the clip still belongs on the timeline).
  function requestedClipSeconds() {
    const frames = framesSelect && parseInt(framesSelect.value, 10);
    if (frames && !isNaN(frames)) return Math.max(1, Math.round(frames / 24));
    return 7;
  }

  function autoAddRenderedClip(url) {
    let done = false;
    const add = (seconds) => {
      if (done) return;
      done = true;
      if (autoClipTimer) { clearTimeout(autoClipTimer); autoClipTimer = null; }
      addClipToProject({
        name: "AI clip",
        url: url,
        duration: seconds > 0 ? seconds : requestedClipSeconds(),
        type: "video",
        track: "video",
      }).then((clip) => {
        if (clip) showToast("On the timeline — add music and text below.");
      });
    };
    const onMeta = () => {
      const d = previewVideo && previewVideo.duration;
      add(d && isFinite(d) && d > 0 ? Math.round(d) : 0);
    };
    if (previewVideo) {
      previewVideo.addEventListener("loadedmetadata", onMeta, { once: true });
      // If metadata never arrives (CORS-refused CDN), fall back to the requested
      // length rather than leaving the clip off the timeline entirely.
      autoClipTimer = setTimeout(() => add(0), 5000);
    } else {
      add(0);
    }
  }

  function showResult(url, tokens, jobId) {
    if (!resultBox) return;
    if (jobId) currentScoreJobId = jobId;
    resultBox.hidden = false;
    resultBox.innerHTML = `
      <p class="ai-gen-done"><i class="fas fa-circle-check"></i> Video ready${tokens ? ` — ${tokens} token(s) spent` : ""}</p>`;
    // Attach the metadata hook BEFORE the source is set, or a cached clip could fire
    // `loadedmetadata` first and the real length would be missed.
    autoAddRenderedClip(url);
    if (previewVideo) {
      loadPreviewMedia(url, "video");
    }
    // Draw the score badge now that the render's job id is known.
    if (typeof refreshScore === "function") refreshScore();
  }

  function pollJob(jobId) {
    return fetch(`${API_BASE}/api/ai/generate/job/${jobId}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("job"))))
      .then((job) => {
        const elapsed = job.elapsed_seconds || 0;
        const label = job.status === "queued" ? "Waiting in fal’s queue"
          : job.status === "in_progress" ? "Rendering your video"
          : job.status === "completed" ? "Done"
          : job.status === "failed" ? "Failed" : job.status;
        // A rough bar, and honest about being rough: it creeps toward 90% while
        // work continues and only completes on the server's real verdict.
        const percent = job.done ? 100 : Math.min(90, 8 + elapsed * 1.2);
        setProgress(
          percent,
          `${label} — ${fmtTime(elapsed)} elapsed`,
          job.done ? "" : "This usually takes 1-3 minutes. You can leave this page open."
        );
        if (!job.done) return;

        endProgress();
        if (job.status === "completed" && job.video_url) {
          // The job id travels with the result: it is the ONLY handle that carries the
          // full signal set the scorer needs, so the studio-only badge can be drawn
          // from a real score rather than a guess.
          showResult(job.video_url, job.tokens_spent, job.job_id || jobId);
          addActivity("Video generated", `AI clip · -${job.tokens_spent} tokens`, "negative");
          if (typeof loadJobs === "function") loadJobs();
          loadProjects();
          // A finished render belongs in the library immediately - without this
          // the sidebar count would still say 0 until the next page load.
          if (typeof loadLibrary === "function") loadLibrary();
          showToast("Video ready.");
        } else {
          const why = job.tokens_refunded
            ? `${job.error || "Generation failed"} — ${job.tokens_refunded} token(s) refunded.`
            : (job.error || "Generation failed.");
          showOutcome(why, false);
          showToast(why);
        }
        bootstrapIdentity();
      })
      .catch(() => {
        setProgress(90, "Still working — could not reach the server for an update…", "Retrying…");
      });
  }

  if (generateBtn) {
    generateBtn.addEventListener("click", function () {
      const promptBox = document.getElementById("aiPrompt");
      const prompt = (promptBox && promptBox.value || "").trim();
      if (!prompt) { showToast("Describe the video you want first."); openPromptOverlay(); return; }
      if (!canSpend) { showToast("Sign in to generate a video."); return; }

      const framesSelect = document.getElementById("aiFrames");
      const payload = {
        prompt: prompt,
        model: (modelSelect && modelSelect.value) || "ltx_video",
        num_frames: Number((framesSelect && framesSelect.value) || 120),
        email: userEmail,
      };

      setGenerating(true);
      if (resultBox) { resultBox.hidden = true; resultBox.innerHTML = ""; }
      setProgress(4, "Starting…", "Charging tokens, then handing this to fal.");

      fetch(GENERATE_START, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify(payload),
      })
        .then((r) => r.json().then((d) => ({ ok: r.ok, d })))
        .then(({ ok, d }) => {
          if (!ok || !d.job_id) {
            const detail = (d && d.detail) || {};
            const msg = detail.error || (typeof d.detail === "string" ? d.detail : "") || d.error || "Could not start the generation.";
            setGenerating(false);
            setProgress(100, msg, detail.egress_dead ? "The server could not reach fal. Ask the operator to restart the app." : "");
            showToast(msg);
            return;
          }
          activeJobId = d.job_id;
          if (d.tokens_available != null) {
            balance = Number(d.tokens_available);
            updateTokenDisplay();
          }
          setProgress(8, `Queued — ${d.tokens_spent} token(s) spent, waiting for fal…`, "This usually takes 1-3 minutes.");
          pollTimer = setInterval(() => pollJob(activeJobId), 4000);
          pollJob(activeJobId);
        })
        .catch(() => {
          setGenerating(false);
          setProgress(100, "Could not reach the server.", "");
          showToast("Could not reach the server — no tokens were spent.");
        });
    });
  }

  // Stopping the WAIT is not cancelling the job: the render may still finish at
  // fal, and the server keeps the job and its tokens. Say exactly that.
  if (stopBtn) {
    stopBtn.addEventListener("click", function () {
      endProgress();
      const note = "Stopped waiting. The job may still finish at fal — check Recent Activity.";
      showOutcome(note, false);
      showToast("Stopped waiting. The job is not cancelled.");
    });
  }

  // Recent generations, from the server. This replaced four hardcoded activity
  // rows that described videos and purchases that never happened.
  function loadJobs() {
    if (!userEmail) return Promise.resolve();
    const list = document.getElementById("activityList");
    if (!list) return Promise.resolve();
    return fetch(`${API_BASE}/api/ai/jobs?email=${encodeURIComponent(userEmail)}`, { headers: authHeaders() })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("jobs"))))
      .then((data) => {
        const jobs = (data && data.jobs) || [];
        if (!jobs.length) return;
        list.innerHTML = jobs.map((job) => {
          const when = job.status === "completed" ? "Ready"
            : job.status === "failed" ? "Failed"
            : job.status === "in_progress" ? "Rendering" : "Queued";
          const cls = job.status === "completed" ? "negative" : job.status === "failed" ? "" : "";
          const amount = job.status === "completed" ? `-${job.tokens_spent} tokens`
            : job.refunded ? `+${job.tokens_spent} refunded` : `${job.tokens_spent} held`;
          const prompt = String(job.prompt || "AI video").slice(0, 60).replace(/[<>&"]/g, "");
          return `<div class="activity-item">
            <div class="activity-icon"><i class="fas fa-video"></i></div>
            <div><p><strong>${when} video</strong> — “${prompt}”</p><span>${job.model || ""}</span></div>
            <span class="activity-tokens ${cls}">${amount}</span>
          </div>`;
        }).join("");
      })
      .catch(() => {});
  }

  // ---------------------------------------------------------------
  // CARTOON / IMAGE GENERATION (2026-09-29)
  // ---------------------------------------------------------------
  // "Cartoon" is a STYLE preset, not a model toggle and not a video type. The
  // style options are built from /api/ai/image-models - the client keeps NO model
  // list of its own, exactly like the video picker. Everything shown (price,
  // token figure, availability) comes from the server payload, so the window can
  // never disagree with what will actually be charged.
  //
  // Honesty rule (STUDIO-CONTRACT.md): if an engine cannot render, it is offered
  // as a DISABLED option naming the reason - never a button that claims a
  // capability that does not exist.
  const IMAGE_MODELS_API = `${API_BASE}/api/ai/image-models`;
  const IMAGE_START = `${API_BASE}/api/ai/generate-image/start`;
  const mediaMode = document.getElementById("aiMediaMode");
  const imageRow = document.getElementById("aiImageRow");
  const imageStyleSel = document.getElementById("aiImageStyle");
  const imageSizeSel = document.getElementById("aiImageSize");
  const imageResSel = document.getElementById("aiImageResolution");
  const imageBtn = document.getElementById("aiImageBtn");
  const imageCostEl = document.getElementById("aiImageCost");
  const imageResultBox = document.getElementById("aiImageResult");
  const imageRefsBox = document.getElementById("aiImageRefs");
  let imageModelsByKey = {};
  // The locked character reference(s) for the series. Client-side only for v1
  // (spec §4.3): passed as image_urls to the edit path, no new persistence.
  let imageRefs = [];
  let imagePollTimer = null;

  function imageModelKey() {
    return (imageStyleSel && imageStyleSel.value) || "";
  }

  function renderImageRefs() {
    if (!imageRefsBox) return;
    if (!imageRefs.length) { imageRefsBox.hidden = true; imageRefsBox.innerHTML = ""; return; }
    imageRefsBox.hidden = false;
    imageRefsBox.innerHTML = imageRefs.map((url, i) =>
      `<span class="ai-image-ref-chip"><i class="fas fa-thumbtack"></i> Reference ${i + 1}`
      + `<button class="tool-btn" type="button" data-ref-remove="${i}" aria-label="Remove reference"><i class="fas fa-xmark"></i></button></span>`
    ).join("");
    imageRefsBox.querySelectorAll("[data-ref-remove]").forEach((btn) => {
      btn.addEventListener("click", () => {
        imageRefs.splice(Number(btn.getAttribute("data-ref-remove")), 1);
        renderImageRefs();
        updateImageCost();
      });
    });
  }

  function updateImageCost() {
    if (!imageCostEl) return;
    const m = imageModelsByKey[imageModelKey()];
    if (!m || m.tokens_needed == null) { imageCostEl.textContent = ""; return; }
    imageCostEl.textContent = `${m.tokens_needed} token(s)/image`;
  }

  function loadImageModels() {
    if (!imageStyleSel) return Promise.resolve();
    return fetch(IMAGE_MODELS_API)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("image-models"))))
      .then((models) => {
        const keys = Object.keys(models || {});
        if (!keys.length) return;
        imageModelsByKey = models || {};
        imageStyleSel.innerHTML = keys.map((key) => {
          const m = models[key] || {};
          // Availability is the SERVER's verdict (available / unavailable_reason).
          if (m.available === false) {
            const why = m.unavailable_reason ? ` — ${m.unavailable_reason}` : " — currently unavailable";
            return `<option value="${key}" disabled>${m.name || key}${why}</option>`;
          }
          const price = m.tokens_needed != null ? ` — ${m.tokens_needed} token(s)` : "";
          return `<option value="${key}">${m.name || key}${price}</option>`;
        }).join("");
        // Default to the CONSISTENCY engine: a series needs a character lock, and
        // FLUX.2 Pro (text-to-image only) cannot provide one.
        if (models.nano_banana_pro) imageStyleSel.value = "nano_banana_pro";
        else if (models.flux_2_pro) imageStyleSel.value = "flux_2_pro";
        applyImageEngineConstraints();
        updateImageCost();
      })
      .catch(() => {});
  }

  // Quality (1K/2K/4K) only means something for Nano Banana Pro; FLUX.2 Pro is
  // priced by megapixel, not by a named resolution. Disable the control rather
  // than let it look meaningful when it is not.
  function applyImageEngineConstraints() {
    const key = imageModelKey();
    if (imageResSel) imageResSel.disabled = key !== "nano_banana_pro";
  }

  function setImageGenerating(on) {
    if (!imageBtn) return;
    imageBtn.disabled = on;
    imageBtn.innerHTML = on
      ? '<i class="fas fa-spinner fa-spin"></i> Generating…'
      : '<i class="fas fa-wand-magic-sparkles"></i> Generate image';
  }

  function showImageResult(url, tokens, jobId) {
    if (!imageResultBox) return;
    imageResultBox.hidden = false;
    // Escape the URL before it reaches an attribute.
    const safe = String(url || "").replace(/"/g, "&quot;");
    imageResultBox.innerHTML =
      `<p class="ai-gen-done"><i class="fas fa-circle-check"></i> Image ready${tokens ? ` — ${tokens} token(s) spent` : ""}</p>`
      + `<img class="ai-image-preview" src="${safe}" alt="Generated cartoon still">`
      + `<button class="btn-primary" id="aiImageToProject" type="button">Add to project</button> `
      + `<button class="btn-outline" id="aiImageLockRef" type="button">Set as character reference</button>`;
    const addBtn = document.getElementById("aiImageToProject");
    if (addBtn) addBtn.addEventListener("click", () => useImageInProject(url, { photographer: "AI cartoon" }));
    const refBtn = document.getElementById("aiImageLockRef");
    if (refBtn) refBtn.addEventListener("click", () => {
      if (!url) return;
      if (!imageRefs.includes(url)) imageRefs.push(url);
      renderImageRefs();
      showToast("Locked as a character reference — later images will match it.");
    });
    if (typeof refreshScore === "function" && jobId) { currentScoreJobId = jobId; refreshScore(); }
  }

  function pollImageJob(jobId) {
    return fetch(`${API_BASE}/api/ai/generate/job/${jobId}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("job"))))
      .then((job) => {
        if (!job.done) return;
        if (imagePollTimer) { clearInterval(imagePollTimer); imagePollTimer = null; }
        setImageGenerating(false);
        if (job.status === "completed" && job.image_url) {
          showImageResult(job.image_url, job.tokens_spent, job.job_id || jobId);
          addActivity("Image generated", `Cartoon still · -${job.tokens_spent} tokens`, "negative");
          if (typeof loadJobs === "function") loadJobs();
          if (typeof loadLibrary === "function") loadLibrary();
          showToast("Image ready.");
        } else {
          const why = job.tokens_refunded
            ? `${job.error || "Generation failed"} — ${job.tokens_refunded} token(s) refunded.`
            : (job.error || "Generation failed.");
          if (imageResultBox) {
            imageResultBox.hidden = false;
            imageResultBox.innerHTML = `<p class="ai-gen-done ai-gen-failed"><i class="fas fa-triangle-exclamation"></i> <span></span></p>`;
            imageResultBox.querySelector("p span").textContent = why;
          }
          showToast(why);
        }
      })
      .catch(() => {});
  }

  if (mediaMode && imageRow) {
    mediaMode.addEventListener("change", () => {
      const isImage = mediaMode.value === "image";
      imageRow.hidden = !isImage;
      if (isImage) { loadImageModels(); renderImageRefs(); updateImageCost(); }
    });
  }
  if (imageStyleSel) imageStyleSel.addEventListener("change", () => { applyImageEngineConstraints(); updateImageCost(); });
  if (imageSizeSel) imageSizeSel.addEventListener("change", updateImageCost);
  if (imageResSel) imageResSel.addEventListener("change", updateImageCost);

  if (imageBtn) {
    imageBtn.addEventListener("click", function () {
      const promptBox = document.getElementById("aiPrompt");
      const prompt = (promptBox && promptBox.value || "").trim();
      if (!prompt) { showToast("Describe the image you want first."); openPromptOverlay(); return; }
      if (!canSpend) { showToast("Sign in to generate an image."); return; }
      const model = imageModelKey();
      const payload = {
        prompt: prompt,
        model: model,
        aspect_ratio: (imageSizeSel && imageSizeSel.value) || "9:16",
        resolution: (imageResSel && !imageResSel.disabled && imageResSel.value) || "1K",
        output_format: "png",
        image_urls: imageRefs.slice(),
        email: userEmail,
      };
      setImageGenerating(true);
      if (imageResultBox) { imageResultBox.hidden = true; imageResultBox.innerHTML = ""; }
      fetch(IMAGE_START, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify(payload),
      })
        .then((r) => r.json().then((d) => ({ ok: r.ok, d })))
        .then(({ ok, d }) => {
          if (!ok || !d.job_id) {
            const detail = (d && d.detail) || {};
            const msg = detail.error || (typeof d.detail === "string" ? d.detail : "") || d.error || "Could not start the image generation.";
            setImageGenerating(false);
            showToast(msg);
            return;
          }
          if (d.tokens_available != null) { balance = Number(d.tokens_available); updateTokenDisplay(); }
          showToast(`Queued — ${d.tokens_spent} token(s) spent.`);
          imagePollTimer = setInterval(() => pollImageJob(d.job_id), 4000);
          pollImageJob(d.job_id);
        })
        .catch(() => {
          setImageGenerating(false);
          showToast("Could not reach the server — no tokens were spent.");
        });
    });
  }

  // ---------------------------------------------------------------
  // TEXT ON VIDEO
  // ---------------------------------------------------------------
  // Real ffmpeg drawtext on the server (POST /api/video/text). Nothing here
  // claims a caption exists until the server returns a rendered clip.
  //
  // Why the browser uploads the bytes: a generated clip lives on fal's CDN, and
  // this host cannot fetch it (v3b.fal.media is not in the gateway egress
  // allowlist). The browser can play it, so it sends the bytes it already has.
  const textInput = document.getElementById("textOverlayInput");
  const textPosition = document.getElementById("textOverlayPosition");
  // Font size + colour (owner 2026-09-25: "add font sizes and color selection in the
  // text on video box"). Both are optional: demo-studio.html shares this script's
  // stylesheet but not its markup, so every read below is guarded.
  const textSize = document.getElementById("textOverlaySize");
  const textColor = document.getElementById("textOverlayColor");
  // `Type of text` (owner 2026-09-23). Read by currentTextType(); guarded with
  // `if (textType)` style access because demo-studio.html shares this script's
  // stylesheet but not its markup.
  const textType = document.getElementById("textOverlayType");
  // Font family (owner 2026-09-25: "text on video need a box of a list of fonts to
  // select"). The options come from GET /api/video/fonts, because the renderer needs
  // a font FILE and only the server knows which files exist on this host.
  const textFont = document.getElementById("textOverlayFont");
  const addTextBtn = document.getElementById("addTextBtn");
  const videoFileInput = document.getElementById("videoFileInput");

  // What "Add text" burns the caption onto. The preview is the source the user
  // is looking at, so it wins; otherwise the first real video clip in the project.
  // Only a URL the browser can actually fetch is returned — a raw filesystem path
  // would make the fetch throw and the button look broken.
  function currentVideoSource() {
    const loaded = browserLoadableUrl(previewVideo && previewVideo.getAttribute("src"));
    if (loaded && previewMediaKind !== "image") return loaded;
    const clip = projectClips().find((c) => c.type !== "image" && c.type !== "text" && c.track !== "audio" && c.path);
    return clip ? browserLoadableUrl(clip.path) : "";
  }

  function applyTextResult(result, message, activityLabel) {
    const url = result.url;
    if (previewVideo) {
      loadPreviewMedia(url, "video");
    }
    // The server records the overlay as a text clip on the project's text track,
    // so re-read the project or the timeline would not show what just happened.
    if (currentProject) loadProject(currentProject.id);
    const box = document.getElementById("aiGenResult");
    if (box) {
      box.hidden = false;
      box.innerHTML = `
        <p class="ai-gen-done"><i class="fas fa-circle-check"></i> ${escapeMediaText(message || "Text added to the video")}</p>`;
    }
    addActivity("Edit action", activityLabel || `Text on video — “${String(result.text || "").slice(0, 40)}”`, "");
    loadProjects();
    showToast(`${message || "Text added"} — the new clip is in the preview.`);
  }

  function postTextOverlay(fileOrBlob, filename) {
    const text = (textInput && textInput.value || "").trim();
    if (!text) { showToast("Type the text you want on the video first."); textInput && textInput.focus(); return; }
    showToast("Adding text to the video…");
    // Open (or create) a project first, so the server records the overlay on the
    // text track and it shows up on the timeline — not just in the preview.
    ensureProject().then((project) => {
      if (!project) return;
      const form = new FormData();
      form.append("file", fileOrBlob, filename || "clip.mp4");
      form.append("text", text);
      form.append("position", (textPosition && textPosition.value) || "bottom");
      // Font size: an explicit pick wins; "Auto size" (the default) keeps the
      // previous behaviour, where the chosen Type of text decides the size.
      form.append("font_size", chosenTextSize());
      // #RRGGBB - the form the overlay engine accepts (verified against this
      // host's ffmpeg; the route also validates it before it reaches the filter).
      form.append("color", (textColor && textColor.value) || "#ffffff");
      // Font family. Sent only when the list actually loaded, so a render never
      // carries a font the server would have to fall back from.
      const fontKey = chosenTextFont();
      if (fontKey) form.append("font", fontKey);
      form.append("project_id", project.id);
      const formHeaders = {};
      try {
        const t = localStorage.getItem("nibvok_token") || "";
        if (t) formHeaders.Authorization = `Bearer ${t}`;
      } catch (e) {}
      fetch(`${VIDEO_API}/text`, { method: "POST", headers: formHeaders, body: form })
        .then((r) => r.json().then((d) => ({ ok: r.ok, d })))
        .then(({ ok, d }) => {
          if (!ok || !d.url) {
            const detail = (d && d.detail) || "could not add the text";
            showToast(typeof detail === "string" ? detail : "could not add the text");
            return;
          }
          applyTextResult(d);
        })
        .catch(() => showToast("Text could not be added — please try again."));
    });
  }

  if (addTextBtn) {
    addTextBtn.addEventListener("click", function () {
      const source = currentVideoSource();
      if (!source) {
        // Nothing to caption yet: let the user supply a clip.
        showToast("Generate a video first, or choose a video file to add text to.");
        if (videoFileInput) videoFileInput.click();
        return;
      }
      showToast("Preparing the video…");
      fetch(source)
        .then((r) => {
          if (!r.ok) throw new Error("fetch");
          return r.blob();
        })
        .then((blob) => postTextOverlay(blob, "clip.mp4"))
        .catch(() => {
          // CORS or network blocked the browser from reading the clip. Say so and
          // take the file the user already has rather than failing silently.
          showToast("Could not read the clip automatically — choose the video file instead.");
          if (videoFileInput) videoFileInput.click();
        });
    });
  }

  if (videoFileInput) {
    videoFileInput.addEventListener("change", function () {
      const file = this.files && this.files[0];
      this.value = "";
      if (!file) return;
      // A file chosen here is meant for whatever action asked for it. `pendingClipJob`
      // remembers which, so the same picker can serve Add text, Auto captions, Enhance
      // and Colour instead of four near-identical hidden inputs.
      const job = pendingClipJob || ((blob, name) => postTextOverlay(blob, name));
      pendingClipJob = null;
      job(file, file.name);
    });
  }

  // ---------------------------------------------------------------
  // TYPE OF TEXT (owner 2026-09-23: "text on video - need tab for type of text")
  // ---------------------------------------------------------------
  // The choice sets the size the server actually burns, so `Type of text` changes
  // the video. Sizes are deliberately spread (caption is body text, title is a
  // header) — two entries a few points apart would be a menu that does nothing
  // visible, which is worse than no menu.
  const TEXT_TYPES = {
    caption: { size: 44, label: "Caption" },
    title: { size: 72, label: "Title" },
    subtitle: { size: 36, label: "Subtitle" },
    "lower-third": { size: 32, label: "Lower third" },
    callout: { size: 52, label: "Callout" },
  };

  function currentTextType() {
    const value = (textType && textType.value) || "caption";
    return TEXT_TYPES[value] || TEXT_TYPES.caption;
  }

  // The font key to send, or "" to let the server use its default face. Guarded
  // because demo-studio.html shares this script but not this markup.
  function chosenTextFont() {
    return (textFont && String(textFont.value || "").trim()) || "";
  }

  // ---- FONT LIST (owner 2026-09-25) ----
  // Fetch the faces this host can actually render. The list is served rather than
  // written into the page so the Studio cannot offer a font the renderer would then
  // silently fail to find - drawtext needs a real font FILE, not just a family name.
  // If the fetch fails the picker keeps a single "Default font" entry, which is
  // honest: the render still works, it just uses the default face.
  (function loadStudioFonts() {
    if (!textFont) return;
    videoRequest("/api/video/fonts").then(function (r) {
      if (!r.ok || !r.data || !Array.isArray(r.data.fonts) || !r.data.fonts.length) {
        textFont.innerHTML = `<option value="">Default font</option>`;
        return;
      }
      const def = r.data.default || "";
      textFont.innerHTML = r.data.fonts
        .map(function (f) {
          const sel = f.key === def ? " selected" : "";
          return `<option value="${escapeMediaText(f.key)}"${sel}>${escapeMediaText(f.label)}</option>`;
        })
        .join("");
    });
  })();

  // The size that actually renders: an explicit pick from the size selector, or -
  // when left on "Auto size" - the size belonging to the chosen Type of text.
  // Returning the resolved number (never a label) keeps this the single place the
  // render's `font_size` comes from.
  function chosenTextSize() {
    const override = textSize && String(textSize.value || "").trim();
    if (override && !isNaN(parseInt(override, 10))) return String(parseInt(override, 10));
    return currentTextType().size;
  }

  // ------------------------------------------------------------------
  // TYPE OF TEXT - TAB ROW (owner 2026-09-23, twice):
  //   "text on video - need tab for type of text"
  //   "the text on video tools do not have a text selector tab to show the
  //    different types to select from."
  //
  // The first attempt shipped a dropdown: the five types existed but were hidden
  // until the control was opened. Tabs show every type at once, which is what was
  // asked for. The tab writes the CHOSEN VALUE back into `#textOverlayType` (now a
  // hidden input), so `currentTextType()` above stays the ONE reader of the choice
  // and the value that reaches the render cannot drift from what the tab shows.
  // ------------------------------------------------------------------
  const textTypeTabs = document.querySelectorAll(".text-type-tab");

  function selectTextType(value) {
    if (!textType || !TEXT_TYPES[value]) return;
    textType.value = value;
    textTypeTabs.forEach((tab) => {
      const on = tab.getAttribute("data-text-type") === value;
      tab.classList.toggle("is-active", on);
      tab.setAttribute("aria-checked", on ? "true" : "false");
      // Roving tabindex: the group is one tab-stop, arrows move within it.
      tab.setAttribute("tabindex", on ? "0" : "-1");
    });
  }

  if (textTypeTabs.length) {
    textTypeTabs.forEach((tab) => {
      tab.addEventListener("click", () => selectTextType(tab.getAttribute("data-text-type")));
      tab.addEventListener("keydown", function (e) {
        const keys = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
        if (!(e.key in keys) && e.key !== "Home" && e.key !== "End") return;
        e.preventDefault();
        const list = Array.prototype.slice.call(textTypeTabs);
        const here = list.indexOf(tab);
        let next;
        if (e.key === "Home") next = 0;
        else if (e.key === "End") next = list.length - 1;
        else next = (here + keys[e.key] + list.length) % list.length;
        const target = list[next];
        selectTextType(target.getAttribute("data-text-type"));
        target.focus();
      });
    });
    // Establish the initial state from the markup rather than assuming it, so a
    // pre-selected tab and the dropdown-era default cannot disagree.
    selectTextType(textType ? textType.value : "caption");
  }

  // ---------------------------------------------------------------
  // ONE VIDEO-SOURCE PATH FOR EVERY CLIP ACTION
  // ---------------------------------------------------------------
  // Add text, Auto captions, Enhance and Colour all need the SAME bytes: the clip
  // on screen, sent by the browser because this host cannot fetch fal's CDN. This
  // helper is the one place that resolves it, so the four actions cannot drift into
  // four slightly different "which clip did I just process?" answers.
  let pendingClipJob = null;

  function withCurrentClip(job) {
    const source = currentVideoSource();
    if (!source) {
      // Nothing to process yet: take the file the user already has.
      pendingClipJob = job;
      showToast("Choose the video file to work on.");
      if (videoFileInput) videoFileInput.click();
      return;
    }
    showToast("Reading the video…");
    fetch(source)
      .then((r) => {
        if (!r.ok) throw new Error("fetch");
        return r.blob();
      })
      .then((blob) => job(blob, "clip.mp4"))
      .catch(() => {
        pendingClipJob = job;
        showToast("Could not read the clip automatically — choose the video file instead.");
        if (videoFileInput) videoFileInput.click();
      });
  }

  // POST an mp4 and get a rendered clip back. Shared by enhance/grade/captions so
  // the auth header and the error text are written once.
  function postClipJob(path, form, onResult) {
    const formHeaders = {};
    try {
      const t = localStorage.getItem("nibvok_token") || "";
      if (t) formHeaders.Authorization = `Bearer ${t}`;
    } catch (e) {}
    return fetch(`${VIDEO_API}${path}`, { method: "POST", headers: formHeaders, body: form })
      .then((r) => r.json().then((d) => ({ ok: r.ok, d })))
      .then(({ ok, d }) => {
        if (!ok || !d.url) {
          const detail = (d && d.detail) || "the video could not be processed";
          showToast(typeof detail === "string" ? detail : "the video could not be processed");
          return null;
        }
        return onResult(d) || d;
      })
      .catch(() => { showToast("That could not be completed — please try again."); return null; });
  }

  function projectIdForJob(project) {
    return (project && project.id) || "";
  }

  // ---- ENHANCE / COLOUR (POST /api/video/enhance | /grade) ----
  // These are real ffmpeg filters. The copy says what they do (sharpen, denoise,
  // colour balance) and never calls them "AI", because no model is involved.
  const FINISH_KINDS = {
    enhance: {
      endpoint: "/enhance",
      field: "strength",
      options: [
        { value: "light", label: "Light" },
        { value: "medium", label: "Medium" },
        { value: "strong", label: "Strong" },
      ],
      title: "Enhance — sharpen, denoise and lift the picture",
    },
    grade: {
      endpoint: "/grade",
      field: "preset",
      options: [], // filled from the server so the UI cannot offer a preset it rejects
      title: "Colour grade — apply a look to the whole clip",
    },
  };

  function startFinishFilter(kind, forcedValue) {
    const cfg = FINISH_KINDS[kind];
    if (!cfg) return;
    const run = (value) => {
      withCurrentClip((blob, filename) => {
        ensureProject().then((project) => {
          if (!project) return;
          showToast(kind === "enhance" ? "Enhancing the video…" : "Applying the colour grade…");
          const form = new FormData();
          form.append("file", blob, filename || "clip.mp4");
          form.append(cfg.field, value);
          form.append("project_id", projectIdForJob(project));
          if (selectedClipId) form.append("clip_id", selectedClipId);
          postClipJob(cfg.endpoint, form, (d) => {
            if (previewVideo) loadPreviewMedia(d.url, "video");
            loadProject(project.id);
            addActivity("Edit action", `${cfg.title.split(" — ")[0]} — ${d.preset_label || d.strength || value}`, "");
            const box = document.getElementById("aiGenResult");
            if (box) {
              box.hidden = false;
              box.innerHTML = `<p class="ai-gen-done"><i class="fas fa-circle-check"></i> ${escapeMediaText(kind === "enhance" ? "Video enhanced" : `Colour: ${d.preset_label || value}`)}</p>`;
            }
            showToast(kind === "enhance" ? "Video enhanced — the new clip is in the preview." : "Colour applied — the new clip is in the preview.");
          });
        });
      });
    };

    // Owner 2026-10-10: a caller (the sidebar AI Tools submenu) can hand us the
    // preset directly, in which case there is nothing to pick.
    if (forcedValue) { run(forcedValue); return; }

    // The options come from the server where possible, so the menu cannot offer a
    // value the endpoint would reject.
    if (cfg.options.length) {
      chooseFinishOption(cfg.title, cfg.options, run);
      return;
    }
    // /api/video/* sits behind AuthOrSession, so this GET must carry the session
    // token; without it the fetch 401s and the picker silently degrades to the
    // "could not load the colour presets" toast.
    fetch(`${VIDEO_API}/filters`, { headers: authHeaders() })
      .then((r) => r.json())
      .then((d) => {
        const presets = (d && d.color_presets) || [];
        if (!presets.length) { showToast("No colour presets are available."); return; }
        chooseFinishOption(cfg.title, presets.map((p) => ({ value: p.id, label: p.label })), run);
      })
      .catch(() => showToast("Could not load the colour presets — please try again."));
  }

  // A small picker built from the server's own option list.
  function chooseFinishOption(title, options, onPick) {
    const host = document.querySelector(".editing-tools") || document.body;
    const old = document.getElementById("finishOptionBox");
    if (old) old.remove();
    const box = document.createElement("div");
    box.id = "finishOptionBox";
    box.className = "tool-group";
    box.innerHTML = `<p class="text-overlay-note">${escapeMediaText(title)}</p>`
      + `<div class="finish-options">`
      + options.map((o, i) => `<button class="tool-btn finish-option" type="button" data-i="${i}">${escapeMediaText(o.label)}</button>`).join("")
      + `</div>`;
    host.appendChild(box);
    box.querySelectorAll(".finish-option").forEach((btn) => {
      btn.addEventListener("click", () => {
        const chosen = options[Number(btn.getAttribute("data-i"))];
        box.remove();
        if (chosen) onPick(chosen.value);
      });
    });
    box.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  // ---- AUTO CAPTIONS (real speech recognition) ----
  // POST /api/video/captions transcribes the clip with Whisper and burns the timed
  // lines in. This is the feature the button used to say was not built.
  function startAutoCaptions() {
    withCurrentClip((blob, filename) => {
      ensureProject().then((project) => {
        if (!project) return;
        showToast("Listening to the video — this can take a moment…");
        const form = new FormData();
        form.append("file", blob, filename || "clip.mp4");
        form.append("position", (textPosition && textPosition.value) || "bottom");
        form.append("font_size", String(TEXT_TYPES.subtitle.size));
        const capFont = chosenTextFont();
        if (capFont) form.append("font", capFont);
        form.append("project_id", projectIdForJob(project));
        postClipJob("/captions", form, (d) => {
          if (previewVideo) loadPreviewMedia(d.url, "video");
          loadProject(project.id);
          const count = Number(d.caption_count) || 0;
          const lines = Array.isArray(d.segments) ? d.segments.length : count;
          addActivity("Edit action", `Auto captions — ${lines} line(s)`, "");
          const box = document.getElementById("aiGenResult");
          if (box) {
            box.hidden = false;
            const spoken = String(d.transcript || "").trim();
            box.innerHTML = `<p class="ai-gen-done"><i class="fas fa-circle-check"></i> Captions added — ${count} line(s)</p>`
              + (spoken ? `<p class="ai-gen-transcript">“${escapeMediaText(spoken.slice(0, 300))}”</p>` : "");
          }
          showToast(`Captions added — ${count} line(s) burned in.`);
        });
      });
    });
  }

  // ---------------------------------------------------------------
  // MY LIBRARY - the sidebar filing system for prior work
  // ---------------------------------------------------------------
  // Owner 2026-09-22: "if the user do not have a library of prior work stored,
  // please create a navigational bar on the side bar of drafts and videos
  // created, some type of filing system of their prior work".
  //
  // Every row and count here comes from a real endpoint - no placeholder rows and
  // no invented numbers:
  //   * /api/video/projects -> the projects, their clip counts and a per-type
  //                            breakdown (so Images/Audio are counted without an
  //                            N+1 request per project)
  //   * /api/ai/jobs        -> generation history (Videos created)
  //
  // An account with no work gets an explicit empty state naming what would appear
  // there, rather than six rows of nothing.
  const LIBRARY_FOLDERS = {
    drafts: {
      title: "Drafts",
      empty: "No drafts yet. A project with no clips yet is saved here as a draft — start one with New Project, or generate a video.",
    },
    videos: {
      title: "Videos created",
      empty: "No renders yet. Finished AI generations appear here with their model and token cost.",
    },
    projects: {
      title: "Projects",
      empty: "No projects yet. Every video you edit is saved as a project you can reopen.",
    },
    images: {
      title: "Images",
      empty: "No images yet. Stock media and generated stills you add to a project are filed here.",
    },
    audio: {
      title: "Audio",
      empty: "No audio yet. Voiceovers and sound added to a project are filed here.",
    },
  };

  //: Filled by loadLibrary(); read by the panel so a folder never re-fetches.
  let libraryData = null;

  // Owner 2026-10-04: "somehow when user reach a limit, the user must download to
  // their computer." A draft is a project with no clips; the Draft Box keeps at
  // most this many open at once and tells the user to download one to free space
  // rather than deleting their work for them.
  const DRAFT_LIMIT = 20;

  function libEscape(value) {
    return String(value == null ? "" : value).replace(/[<>&"]/g, "");
  }

  function setLibCount(id, value) {
    const el = document.getElementById(id);
    if (el) el.textContent = String(value);
  }

  function loadLibrary() {
    if (!userEmail) return Promise.resolve();

    const projectsReq = videoRequest("/api/video/projects")
      .then((r) => (r.ok && r.data ? (r.data.projects || []) : []))
      .catch(() => []);

    const jobsReq = videoRequest("/api/ai/jobs?limit=50")
      .then((r) => (r.ok && r.data ? (r.data.jobs || []) : []))
      .catch(() => []);

    return Promise.all([projectsReq, jobsReq]).then(([projects, jobs]) => {
      const totals = { images: 0, audio: 0, text: 0, video: 0 };
      projects.forEach((p) => {
        const t = p.tracks || {};
        totals.images += Number(t.image || 0);
        totals.audio += Number(t.audio || 0);
        totals.text += Number(t.text || 0);
        totals.video += Number(t.video || 0);
      });
      // A draft is a project with no clips in it: real state, not a guess.
      const drafts = projects.filter((p) => !p.clips);
      const completed = jobs.filter((j) => j.status === "completed");

      libraryData = { projects, jobs, completed, drafts, totals };

      setLibCount("libCountDrafts", drafts.length);
      setLibCount("libCountVideos", completed.length);
      setLibCount("libCountProjects", projects.length);
      setLibCount("libCountImages", totals.images);
      setLibCount("libCountAudio", totals.audio);
    }).catch(() => {});
  }

  // Owner 2026-10-04: "when you click drafts, the videos in draft library shall
  // appear directly below the drafts button." The panel is a normal-flow <li> (see
  // `.library-panel-item`), so moving THE one shared panel to sit right after the
  // clicked folder row puts its rows under that button instead of at the foot of the
  // whole sidebar — and keeps a single renderer for all five folders rather than
  // five copies that could drift.
  function placeLibraryPanel(folder) {
    const wrap = document.getElementById("libraryPanelItem");
    const nav = document.getElementById("sidebarNav");
    if (!wrap || !nav) return;
    const item = nav.querySelector(`.library-nav[data-library="${folder}"]`);
    if (!item || !item.parentNode) return;
    if (item.nextElementSibling !== wrap) item.parentNode.insertBefore(wrap, item.nextSibling);
  }

  function renderLibraryPanel(folder) {
    const wrap = document.getElementById("libraryPanelItem");
    const list = document.getElementById("libraryList");
    const title = document.getElementById("libraryPanelTitle");
    if (!wrap || !list) return;

    const meta = LIBRARY_FOLDERS[folder];
    if (!meta) { wrap.hidden = true; return; }
    if (title) title.textContent = meta.title;
    // The panel belongs directly under the folder the user just clicked.
    placeLibraryPanel(folder);

    const data = libraryData;
    if (!data) {
      list.innerHTML = `<li class="library-empty">Loading your library…</li>`;
      wrap.hidden = false;
      return;
    }

    const rows = [];
    const isDrafts = folder === "drafts";
    // Owner 2026-10-04: "when user clicks draft box, a larger box must pop out, so
    // user can read clearly the name of the draft." A draft row therefore opens the
    // detail modal (openDraftBox) instead of loading the project straight away; the
    // non-draft folders keep their direct-open behaviour.
    const addProject = (p) => rows.push({
      label: libEscape(p.name || p.id),
      meta: `${p.clips || 0} clip(s) · ${fmtTime(p.duration || 0)}`,
      open: () => (isDrafts ? openDraftBox(p) : openLibraryProject(p.id)),
      draft: isDrafts ? p : null,
    });

    if (folder === "drafts") data.drafts.forEach(addProject);
    else if (folder === "projects") filterProjects(data.projects).forEach(addProject);
    else if (folder === "videos") {
      data.completed.forEach((j) => rows.push({
        label: libEscape(String(j.prompt || "AI video").slice(0, 70)),
        meta: `${libEscape(j.model || "")} · ${j.tokens_spent || 0} token(s)`,
        open: j.video_url ? () => loadLibraryVideo(j) : null,
      }));
    } else if (folder === "images" || folder === "audio") {
      const wanted = folder === "images" ? "image" : "audio";
      data.projects.forEach((p) => {
        const n = Number((p.tracks || {})[wanted] || 0);
        if (n) rows.push({
          label: libEscape(p.name || p.id),
          meta: `${n} ${wanted} clip(s)`,
          open: () => openLibraryProject(p.id),
        });
      });
    }

    // Owner 2026-10-04: "somehow when user reach a limit, the user must download to
    // their computer." The note is shown while the limit is reached, and Download
    // (below) is what frees space; nothing is blocked or discarded silently.
    const limitNote = (isDrafts && data.drafts.length >= DRAFT_LIMIT)
      ? `<li class="library-limit-note">You've reached the draft limit (${DRAFT_LIMIT}). Download a draft to your computer to free space, then delete it here.</li>`
      : "";

    if (!rows.length) {
      list.innerHTML = limitNote + `<li class="library-empty">${meta.empty}</li>`;
      wrap.hidden = false;
      return;
    }

    list.innerHTML = limitNote + rows.map((r, i) => {
      const actions = r.draft
        ? `<span class="library-row-actions">`
          + `<button type="button" class="library-row-btn" data-draft-download="${libEscape(r.draft.id)}" title="Download this draft">Download</button>`
          + `<button type="button" class="library-row-btn library-row-btn--danger" data-draft-delete="${libEscape(r.draft.id)}" title="Delete this draft">Delete</button>`
          + `</span>`
        : "";
      return `<li data-lib-row="${i}"><span class="library-name">${r.label}</span><span class="library-meta">${r.meta}</span>${actions}</li>`;
    }).join("");
    list.querySelectorAll("[data-lib-row]").forEach((li) => {
      const row = rows[Number(li.getAttribute("data-lib-row"))];
      if (!row || !row.open) return;
      li.addEventListener("click", row.open);
    });
    list.querySelectorAll("[data-draft-download]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        downloadDraft(draftById(btn.getAttribute("data-draft-download")));
      });
    });
    list.querySelectorAll("[data-draft-delete]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        deleteDraft(draftById(btn.getAttribute("data-draft-delete")));
      });
    });
    wrap.hidden = false;
  }

  function draftById(id) {
    const drafts = (libraryData && libraryData.drafts) || [];
    return drafts.find((p) => String(p.id) === String(id)) || { id: id };
  }

  // Owner 2026-10-04: "when user clicks draft box, a larger box must pop out, so
  // user can read clearly the name of the draft." The modal shows the full name at
  // a large size plus the draft's meta and its Open/Download/Delete actions.
  function openDraftBox(project) {
    const modal = document.getElementById("draftBoxModal");
    if (!modal) { openLibraryProject(project.id); return; }
    modal.dataset.projectId = project.id || "";
    const nameEl = document.getElementById("draftBoxName");
    if (nameEl) nameEl.textContent = project.name || project.id || "Untitled draft";
    const metaEl = document.getElementById("draftBoxMeta");
    if (metaEl) {
      const bits = [
        `${project.clips || 0} clip(s)`,
        fmtTime(project.duration || 0),
      ];
      if (project.updated_at) bits.push(`updated ${String(project.updated_at).slice(0, 10)}`);
      if (project.created_at) bits.push(`created ${String(project.created_at).slice(0, 10)}`);
      metaEl.textContent = bits.join(" · ");
    }
    modal.hidden = false;
    const close = document.getElementById("draftBoxClose");
    if (close) close.focus();
  }

  function closeDraftBox() {
    const modal = document.getElementById("draftBoxModal");
    if (modal) modal.hidden = true;
  }

  // Owner 2026-10-04: "the user must download to their computer." Fetch the full
  // project (the row only carries a summary) and save it as a JSON file named from
  // the draft, so the work leaves the Draft Box intact and re-openable later.
  function downloadDraft(project) {
    const id = project && project.id;
    if (!id) return;
    videoRequest(`/api/video/project/${encodeURIComponent(id)}`).then((r) => {
      const full = r.ok && r.data ? r.data.project : null;
      if (!full) { showToast(serverError(r) || "Could not fetch that draft."); return; }
      const blob = new Blob([JSON.stringify(full, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const safe = String(project.name || id).toLowerCase().replace(/[^a-z0-9-_]+/g, "-").replace(/^-+|-+$/g, "") || "draft";
      const a = document.createElement("a");
      a.href = url;
      a.download = `${safe}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 0);
      showToast(`Downloaded “${project.name || id}” to your computer.`);
    });
  }

  // Owner 2026-10-04: "figure out a way if user wants to delete a draft." Confirm
  // first (a delete cannot be undone), then DELETE the project and redraw the panel
  // from fresh server state so the count and the limit note stay truthful.
  function deleteDraft(project) {
    const id = project && project.id;
    if (!id) return;
    const label = project.name || id;
    if (!window.confirm(`Delete the draft “${label}”? This cannot be undone.`)) return;
    videoRequest(`/api/video/project/${encodeURIComponent(id)}`, { method: "DELETE" }).then((r) => {
      if (!r.ok) { showToast(serverError(r)); return; }
      closeDraftBox();
      showToast(`Deleted draft “${label}”.`);
      loadLibrary().then(() => {
        const active = document.querySelector(".library-nav.active");
        renderLibraryPanel(active ? active.getAttribute("data-library") : "drafts");
      });
    });
  }

  function initDraftBox() {
    const modal = document.getElementById("draftBoxModal");
    if (!modal) return;
    const close = document.getElementById("draftBoxClose");
    if (close) close.addEventListener("click", closeDraftBox);
    modal.addEventListener("click", (e) => { if (e.target === modal) closeDraftBox(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !modal.hidden) closeDraftBox(); });
    const currentDraft = () => draftById(modal.dataset.projectId);
    const openBtn = document.getElementById("draftBoxOpen");
    if (openBtn) openBtn.addEventListener("click", () => {
      const p = currentDraft();
      closeDraftBox();
      if (p && p.id) openLibraryProject(p.id);
    });
    const dlBtn = document.getElementById("draftBoxDownload");
    if (dlBtn) dlBtn.addEventListener("click", () => downloadDraft(currentDraft()));
    const delBtn = document.getElementById("draftBoxDelete");
    if (delBtn) delBtn.addEventListener("click", () => deleteDraft(currentDraft()));
  }

  function openLibraryProject(projectId) {
    loadProject(projectId).then((p) => {
      if (!p) { showToast("That project could not be opened."); return; }
      showView("studio");
      // Owner 2026-10-04: "when i click a video, the video does not load
      // automatically in the video viewer." Loading a project must put its media
      // back on the screen, so the first playable video clip is loaded into the
      // preview rather than leaving whatever was there before.
      const chosen = (p.clips || []).find((c) => clipKind(c) === "video" && clipUrl(c));
      if (chosen) {
        loadPreviewMedia(clipUrl(chosen), "video");
        showToast(`Opened “${p.name || p.id}” — loaded its first clip into the viewer.`);
      } else {
        showToast(`Opened “${p.name || p.id}” from your library.`);
      }
    });
  }

  // Reuse the preview's own loader so a library video plays exactly like a
  // generated one. The URL is a real stored artifact URL, never a stand-in.
  function loadLibraryVideo(job) {
    const shown = loadPreviewMedia(job.video_url, "video");
    showView("studio");
    showToast(shown
      ? "Loaded from your library into the preview."
      : "That render's file is not in the served media directory, so it cannot play here.");
  }

  // ---------------------------------------------------------------
  // AI TOOLS — right rail (owner 2026-10-10; re-homed sidebar -> rail)
  // ---------------------------------------------------------------
  // The AI Tools box lives in the editor's RIGHT RAIL, under the model box. Its four
  // actions are the
  // SAME implementations the editor buttons used to call inline; lifted into one map
  // so the sidebar submenu calls them directly. The editor's own .tool-btn loop is
  // untouched. Colour grade is handled by the submenu (it reveals a nested list).
  const AI_TOOL_ACTIONS = {
    broll: function () {
      // There is no dedicated B-roll service. The only generator that exists is the
      // text-to-video box in the editor; say that instead of implying a feature.
      showToast("No B-roll feature — the “Generate a video” box in the editor is the only generator, and its clips can be cut in as B-roll. No tokens used.");
      openPromptOverlay();
    },
    captions: function () { startAutoCaptions(); },
    enhance: function () { startFinishFilter("enhance"); },
  };

  function initAiToolsBar() {
    const bar = document.getElementById("aiToolsBar");
    const item = document.getElementById("aiToolsPanelItem");
    const menu = document.getElementById("aiToolsMenu");
    if (!bar || !item) return;

    bar.setAttribute("aria-controls", "aiToolsPanelItem");
    bar.setAttribute("aria-expanded", "false");

    function setOpen(open) {
      item.hidden = !open;
      bar.classList.toggle("is-open", open);
      bar.setAttribute("aria-expanded", open ? "true" : "false");
      if (open) {
        const close = document.getElementById("aiToolsOverlayClose");
        if (close) close.focus();
      }
    }
    function toggle() { setOpen(item.hidden); }
    bar.addEventListener("click", toggle);
    /* Owner 2026-10-10: AI Tools is now an overlay POPUP. Close it by the X, by
       clicking the backdrop, or with Escape. */
    const aiClose = document.getElementById("aiToolsOverlayClose");
    if (aiClose) aiClose.addEventListener("click", () => setOpen(false));
    item.addEventListener("click", (e) => { if (e.target === item) setOpen(false); });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !item.hidden) setOpen(false);
    });

    // Clicks INSIDE the panel (submenu rows, the AI Library link) must not bubble up
    // to any ancestor click handler; stopPropagation is kept as a harmless guard now
    // that the panel lives in a body-level overlay rather than the sidebar.
    if (menu) {
      menu.addEventListener("click", (e) => {
        if (e.target.closest("a")) return; // let the link navigate
        e.stopPropagation();
      });
    }

    const gradeItem = document.getElementById("aiGradeItem");
    const gradeSub = document.getElementById("aiGradeSub");
    let gradeLoaded = false;

    function loadGradePresets() {
      // Same source the editor's Grade picker reads, so this menu can never offer a
      // preset the endpoint would reject.
      fetch(`${VIDEO_API}/filters`, { headers: authHeaders() })
        .then((r) => r.json())
        .then((d) => {
          const presets = (d && d.color_presets) || [];
          gradeLoaded = true;
          if (!presets.length) {
            gradeSub.innerHTML = `<li class="ai-tools-subitem ai-tools-none">No colour presets are available.</li>`;
            return;
          }
          gradeSub.innerHTML = presets.map((p) =>
            `<li class="ai-tools-subitem" data-grade="${escapeMediaText(p.id)}"><i class="fas fa-circle-half-stroke"></i> ${escapeMediaText(p.label)}</li>`
          ).join("");
          gradeSub.querySelectorAll("[data-grade]").forEach((li) => {
            li.addEventListener("click", (e) => {
              e.stopPropagation();
              li.classList.add("is-playing");
              startFinishFilter("grade", li.getAttribute("data-grade"));
            });
          });
        })
        .catch(() => {
          gradeLoaded = false;
          gradeSub.innerHTML = `<li class="ai-tools-subitem ai-tools-none">Could not load the colour presets — please try again.</li>`;
        });
    }

    function toggleGrade() {
      if (!gradeItem || !gradeSub) return;
      const open = gradeSub.hidden;
      gradeSub.hidden = !open;
      gradeItem.classList.toggle("is-open", open);
      gradeItem.setAttribute("aria-expanded", open ? "true" : "false");
      if (open && !gradeLoaded) loadGradePresets();
    }

    if (menu) {
      menu.querySelectorAll(".ai-tools-subitem[data-ai-tool]").forEach((row) => {
        row.addEventListener("click", () => {
          const tool = row.getAttribute("data-ai-tool");
          if (tool === "grade") { toggleGrade(); return; }
          const fn = AI_TOOL_ACTIONS[tool];
          if (fn) fn();
        });
      });
    }
  }

  function initLibraryNav() {
    const nav = document.getElementById("sidebarNav");
    if (!nav) return;
    nav.querySelectorAll(".library-nav").forEach((item) => {
      item.addEventListener("click", (e) => {
        // Owner 2026-09-29 item 4: this row's real view is the library panel. The
        // generic sidebar loop (showView) also runs on the same click and used to
        // fall through to the "isn’t wired yet" toast; stop the propagation so the
        // panel is the only thing that opens, and showView keeps its highlight for
        // the non-library rows.
        e.stopPropagation();
        const folder = item.getAttribute("data-library");
        nav.querySelectorAll(".library-nav").forEach((other) => {
          other.classList.toggle("active", other === item);
        });
        renderLibraryPanel(folder);
      });
    });
    const close = document.getElementById("libraryPanelClose");
    if (close) {
      close.addEventListener("click", () => {
        const wrap = document.getElementById("libraryPanelItem");
        if (wrap) wrap.hidden = true;
        nav.querySelectorAll(".library-nav").forEach((o) => o.classList.remove("active"));
      });
    }

    // Owner 2026-09-29 item 2: the sidebar projects search filters the REAL
    // projects list. Typing opens the Projects panel (so matches are visible) and
    // re-draws the Recent Projects grid from the same filtered array, so the two
    // views can never disagree about what matches. (A click inside this row must
    // not bubble to the generic nav loop.)
    const row = document.getElementById("projectSearchRow");
    if (row) row.addEventListener("click", (e) => e.stopPropagation());
    const box = document.getElementById("projectSearch");
    if (box) {
      box.addEventListener("input", function () {
        projectFilter = this.value || "";
        renderLibraryPanel("projects");
        loadProjects();
      });
      box.addEventListener("focus", () => renderLibraryPanel("projects"));
    }
  }

  loadModels();
  loadPlatformStatus();

  // Paint the timeline ONCE at startup, before any project is applied.
  //
  // Owner 2026-09-22: "i dont see timelines on the timeline bars". The cause was
  // ordering, not styling: renderTimeline() was only ever reached from
  // applyProject() and the zoom buttons, so a studio with no project loaded drew
  // NOTHING - the ruler row and all four lanes stayed blank until a project
  // happened to load. With no duration it now draws the default scale and the empty
  // lane outlines; the moment a project is applied the same function redraws from
  // the real duration.
  renderTimeline();

  loadProjects();
  initLibraryNav();
  // Owner 2026-10-10: the "My Library" control beside the Describe box opens the
  // creator's library (the My Library panel), the same renderer the sidebar uses.
  const aiMyLibraryBtn = document.getElementById("aiMyLibraryBtn");
  if (aiMyLibraryBtn) aiMyLibraryBtn.addEventListener("click", () => renderLibraryPanel("projects"));
  initAiToolsBar();
  initDraftBox();

  bootstrapIdentity();

  const FEATURE_COPY = {
    brand_matches: { icon: "fa-heart", title: "Brand Matches", copy: "Pair with beauty brands that fit your audience." },
    virtual_tryon: { icon: "fa-magic", title: "AI Virtual Try-On", copy: "Preview looks before you film." },
    trend_tracker: { icon: "fa-chart-line", title: "Trend Tracker", copy: "See which products and looks are spiking." },
    grwm_generator: { icon: "fa-video", title: "GRWM Generator", copy: "Turn a routine into a ready-to-post video." },
    workout_generator: { icon: "fa-dumbbell", title: "Workout Generator", copy: "Build sets, circuits, and film-ready plans." },
    nutrition_tracker: { icon: "fa-apple-alt", title: "Nutrition Tracker", copy: "Log macros and pair meals with content." },
    content_studio: { icon: "fa-video", title: "Content Studio", copy: "Cut, caption, and publish from one timeline." },
    analytics: { icon: "fa-chart-line", title: "Analytics", copy: "Track views, engagement, and what converts." },
    schedule: { icon: "fa-calendar-alt", title: "Schedule", copy: "Auto-post at peak times." },
  };

  const FALLBACK_ROUTES = {
    beauty: {
      industry: "beauty",
      dashboard: "/dashboard/beauty",
      features: ["brand_matches", "virtual_tryon", "trend_tracker", "grwm_generator"],
      welcome: "Your beauty creator studio is ready. Try-on, brand matches, and GRWM in one place.",
    },
    fitness: {
      industry: "fitness",
      dashboard: "/dashboard/fitness",
      features: ["workout_generator", "nutrition_tracker"],
      welcome: "Your fitness studio is ready. Generate workouts and track nutrition next to the timeline.",
    },
    general: {
      industry: "general",
      dashboard: "/dashboard/general",
      features: ["content_studio", "analytics", "schedule"],
      welcome: "Your social media creator studio is ready. Create, edit, and publish content faster than ever.",
    },
  };

  function detectIndustryLocal(blob) {
    const INDUSTRY_KEYWORDS = {
      beauty: {
        keywords: ["beauty", "skincare", "makeup", "fashion", "cosmetic", "grwm", "mua", "lipstick", "glow", "lashes"],
        hashtags: ["#beauty", "#skincare", "#makeup", "#cleanbeauty", "#grwm", "#fashion"],
        dashboard: "/dashboard/beauty",
        features: ["brand_matches", "virtual_tryon", "trend_tracker", "grwm_generator"],
      },
      fitness: {
        keywords: ["fitness", "workout", "gym", "trainer", "nutrition", "yoga", "athlete", "hiit"],
        hashtags: ["#fitness", "#workout", "#gym", "#fitfam", "#nutrition"],
        dashboard: "/dashboard/fitness",
        features: ["workout_generator", "nutrition_tracker"],
      },
      tech: {
        keywords: ["tech", "software", "gadget", "coding", "developer", "startup"],
        hashtags: ["#tech", "#gadgets", "#coding", "#ai"],
        dashboard: "/dashboard/general",
        features: ["content_studio", "analytics", "schedule"],
      },
    };
    const text = String(blob || "").toLowerCase();
    const scores = {};
    Object.keys(INDUSTRY_KEYWORDS).forEach((industry) => { scores[industry] = 0; });
    Object.entries(INDUSTRY_KEYWORDS).forEach(([industry, data]) => {
      data.keywords.forEach((keyword) => {
        if (text.includes(keyword)) scores[industry] += 25;
      });
      data.hashtags.forEach((hashtag) => {
        if (text.includes(hashtag.toLowerCase())) scores[industry] += 15;
      });
    });
    const maxScore = Math.max(...Object.values(scores));
    if (maxScore <= 30) return "general";
    const winner = Object.keys(scores).reduce((a, b) => (scores[a] >= scores[b] ? a : b));
    return winner === "tech" ? "general" : winner;
  }

  function applyIndustryRoute(route) {
    const industry = route.industry || "general";
    const pack = FALLBACK_ROUTES[industry] || FALLBACK_ROUTES.general;
    const features = route.features && route.features.length ? route.features : pack.features;
    const copy = document.getElementById("welcomeCopy");
    const pill = document.getElementById("industryPill");
    const label = document.getElementById("industryLabel");
    const gridEl = document.getElementById("industryFeatureGrid");
    document.body.dataset.industry = industry;
    document.body.dataset.dashboard = route.dashboard || pack.dashboard;
    applyWelcomeTitle(industry);
    if (copy) copy.textContent = pack.welcome;
    if (pill) pill.textContent = `${industry} dashboard`;
    if (label) label.textContent = industry;
    if (gridEl) {
      gridEl.innerHTML = features.map((key) => {
        const item = FEATURE_COPY[key] || { icon: "fa-layer-group", title: key, copy: "Industry feature" };
        return `<article class="industry-feature-card"><i class="fas ${item.icon}"></i><strong>${item.title}</strong><span>${item.copy}</span></article>`;
      }).join("");
    }
  }

  const params = new URLSearchParams(window.location.search);
  const creatorHint = params.get("industry") || params.get("niche") || params.get("q") || document.body.dataset.creator || "general";
  fetch((window.NIBVOK_API_BASE || window.location.origin) + "/api/industry/detect", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ bio: creatorHint, niche: creatorHint, industry: params.get("industry") || "" }),
  })
    .then((r) => {
      if (!r.ok) throw new Error("industry api");
      return r.json();
    })
    .then(applyIndustryRoute)
    .catch(() => applyIndustryRoute(FALLBACK_ROUTES[detectIndustryLocal(creatorHint)]));

  // ==================================================================
  // Owner 2026-09-25 batch (logged in ox88/STUDIO-REQUEST-LOG.md)
  // ==================================================================

  // ---- Studio assistant chat (replaces the Background-theme box) ---------
  // Owner 2026-09-29: "the Background theme box ... replace that box with a chat box.
  // IMPORTANT — this is a real chat with an LLM: wire it to the app's existing
  // model/LLM path ... Do NOT fake replies, do NOT hardcode canned answers."
  //
  // The swatch/theme code that used to live here is REMOVED. It wrote one custom
  // property the background read; that feature is gone, so any theme a previous
  // version persisted is cleared on load rather than left applied with no control.
  //
  // The chat is a real round-trip: POST /api/ai/chat -> app/services/studio_chat.py,
  // which calls the app's configured provider with the app's own credential. When the
  // key is absent the server answers `available:false` with the reason and this UI
  // shows that honest reason instead of inventing a reply.
  try {
    document.documentElement.removeAttribute("data-studio-theme");
    document.documentElement.style.removeProperty("--studio-surface");
    localStorage.removeItem("nibvok_studio_theme");
  } catch (e) {}

  (function initStudioChat() {
    const log = document.getElementById("chatLog");
    const input = document.getElementById("chatInput");
    const send = document.getElementById("chatSend");
    const status = document.getElementById("chatStatus");
    if (!log || !input || !send) return;

    // The transcript is kept in memory only: the endpoint is stateless, so a reload
    // is a fresh conversation. Roles are strictly user/assistant (the server drops
    // anything else, so a client cannot smuggle a `system` turn in).
    const history = [];
    let busy = false;

    function append(role, text, extraClass) {
      const empty = document.getElementById("chatEmpty");
      if (empty) empty.remove();
      const el = document.createElement("div");
      el.className = `studio-chat-msg ${role === "user" ? "is-user" : "is-bot"}${extraClass ? ` ${extraClass}` : ""}`;
      el.textContent = text;
      log.appendChild(el);
      log.scrollTop = log.scrollHeight;
      return el;
    }

    function setBusy(on) {
      busy = on;
      send.disabled = on;
      if (status) status.textContent = on
        ? "Thinking…"
        : "Ask about hooks, scripts, captions or ideas.";
    }

    function ask(text) {
      const message = String(text || "").trim();
      if (!message || busy) return;
      append("user", message);
      history.push({ role: "user", content: message });
      input.value = "";
      setBusy(true);
      const pending = append("assistant", "…", "is-pending");
      videoRequest("/api/ai/chat", { method: "POST", body: { messages: history } })
        .then((r) => {
          pending.remove();
          const d = (r && r.data) || {};
          if (!r.ok) {
            append("assistant", `Chat failed: ${serverError(r)}`, "is-error");
            return;
          }
          if (d.available && d.reply) {
            append("assistant", d.reply);
            history.push({ role: "assistant", content: d.reply });
            return;
          }
          // The key is absent or the provider failed: show the server's own reason
          // and spend nothing. Never a canned answer.
          append("assistant", d.error || "The assistant is unavailable right now.", "is-error");
        })
        .catch(() => {
          pending.remove();
          append("assistant", "The assistant could not be reached — please try again.", "is-error");
        })
        .then(() => setBusy(false));
    }

    send.addEventListener("click", () => ask(input.value));
    input.addEventListener("keydown", (e) => {
      // Enter sends; Shift+Enter keeps the newline the textarea allows.
      if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); ask(input.value); }
    });

    // Owner 2026-10-04 (Iris-relayed): "...an option to the user to click x to exit".
    // The X dismisses the floating assistant for this page view. It removes the
    // overlay rather than leaving an empty shell; a reload restores it.
    const close = document.getElementById("chatClose");
    const box = document.getElementById("themeBox");
    if (close && box) {
      close.addEventListener("click", () => { box.hidden = true; });
    }
  })();

  // ---- Studio-only quality score badge ------------------------------------
  // "create video scoring system for the users to help them with the quality of their
  // video" + "all scores shall be marked on the upper right hand of the video when the
  // video is in the creative studio only and not when it leaves the studio."
  //
  // Rendered as DOM (see #studioScoreBadge) and never burned into the pixels, so the
  // score cannot travel with the exported file. The number comes from the server's
  // deterministic scorer via POST /api/video/score - the studio never invents one.
  const scoreBadge = document.getElementById("studioScoreBadge");
  const scoreValue = document.getElementById("studioScoreValue");
  const scoreAxes = document.getElementById("studioScoreAxes");

  function hideScoreBadge() {
    if (scoreBadge) scoreBadge.hidden = true;
  }

  function showScoreBadge(data) {
    if (!scoreBadge || !data || typeof data.score !== "number") return;
    let band = "is-low";
    if (data.score >= (data.strong_score || 80)) band = "is-strong";
    else if (data.score >= 60) band = "is-mid";
    scoreBadge.classList.remove("is-strong", "is-mid", "is-low");
    scoreBadge.classList.add(band);
    if (scoreValue) scoreValue.textContent = String(data.score);
    if (scoreAxes) {
      // The server returns `axes` as a LIST of {key,label,subscore}; read that shape
      // rather than assuming an object, or every axis chip would render empty.
      const list = Array.isArray(data.axes) ? data.axes : [];
      scoreAxes.innerHTML = list
        .filter((a) => a && a.subscore !== undefined && a.subscore !== null)
        .map((a) => {
          const label = String(a.label || a.key || "").replace(/[<>&"]/g, "");
          return `<span>${label} ${Math.round(a.subscore)}</span>`;
        })
        .join("");
    }
    scoreBadge.hidden = false;
  }

  // The originating render's job id, when the video on screen came from a generation.
  // Only a job carries the full signal set (model, prompt, artifact size), so it is
  // always preferred over the project id.
  let currentScoreJobId = "";

  // Ask the server for this video's score. Silent on failure: a missing score must
  // never look like an error in the middle of editing.
  function refreshScore() {
    if (!scoreBadge) return Promise.resolve(null);
    const body = {};
    if (currentScoreJobId) body.job_id = currentScoreJobId;
    else if (currentProject && currentProject.id) body.project_id = currentProject.id;
    else { hideScoreBadge(); return Promise.resolve(null); }
    return videoRequest("/api/video/score", { method: "POST", body: body })
      .then((r) => {
        const d = r.data || {};
        // `score: null` with `signals_missing` is the server being honest that a saved
        // project clip has nothing scoreable in it. Keep the badge hidden rather than
        // showing a number that was not derived from anything.
        if (!r.ok || typeof d.score !== "number") { hideScoreBadge(); return null; }
        showScoreBadge(d);
        return d;
      })
      .catch(() => { hideScoreBadge(); return null; });
  }

  // ---- "Name this video" popup -------------------------------------------
  // "when a video is loaded to screen, a pop shall always pop up to be named and moved
  // to projects immediately to store users work."
  //
  // Guarded to once per source URL per page load: without that, merely re-opening the
  // same clip would interrupt editing with the same dialog again.
  const nameOverlay = document.getElementById("nameClipOverlay");
  const nameInput = document.getElementById("nameClipInput");
  const nameHint = document.getElementById("nameClipHint");
  const namedUrls = new Set();
  let pendingNameUrl = "";
  // Owner 2026-09-29 item 5: when the popup is opened by a project card's Rename
  // button, it renames THAT project by id rather than the currently open one. Empty
  // means "the normal new-video flow" (rename the current project).
  let renameTargetId = "";

  function closeNameOverlay() {
    if (nameOverlay) nameOverlay.hidden = true;
    renameTargetId = "";
  }

  function saveProjectName(name) {
    const clean = String(name || "").trim().slice(0, 80);
    const targetId = renameTargetId || (currentProject && currentProject.id) || "";
    if (!clean || !targetId) { closeNameOverlay(); return; }
    videoRequest(`/api/video/project/${encodeURIComponent(targetId)}`, {
      method: "PATCH",
      body: { name: clean },
    }).then((r) => {
      if (!r.ok) { showToast(serverError(r)); return; }
      const saved = (r.data && (r.data.project || r.data)) || {};
      if (saved.name && currentProject && currentProject.id === targetId) currentProject.name = saved.name;
      // The grid re-fetches from the server, so the new name is what the record now
      // says - not an optimistic local relabel.
      loadProjects();
      if (typeof loadLibrary === "function") loadLibrary();
    });
  }

  // Open the shared name popup to rename an EXISTING project (item 5). Reuses the
  // popup every generated video already goes through, so there is one naming path.
  function openProjectRename(projectId, currentName) {
    if (!nameOverlay || !projectId) return;
    renameTargetId = projectId;
    if (nameInput) nameInput.value = currentName || "";
    if (nameHint) nameHint.textContent = "Renaming this project — the new name is saved to Projects.";
    nameOverlay.hidden = false;
    if (nameInput) { nameInput.focus(); nameInput.select(); }
  }

  function openNameOverlay(suggested) {
    if (!nameOverlay) return;
    renameTargetId = "";
    const fallback = (currentProject && currentProject.name) || "Studio project";
    if (nameInput) nameInput.value = suggested || fallback;
    if (nameHint) {
      nameHint.textContent = currentProject && currentProject.id
        ? "Saved to Projects automatically."
        : "A project will be created for this video.";
    }
    nameOverlay.hidden = false;
    if (nameInput) { nameInput.focus(); nameInput.select(); }
  }

  // Called whenever a VIDEO reaches the screen (generation finished, a gallery clip
  // opened, an upload previewed). Always ensures a project exists first, because the
  // whole point is that the work is stored rather than living only in the preview.
  function onVideoLoadedToScreen(url, suggestedName) {
    if (!url || namedUrls.has(url)) return;
    namedUrls.add(url);
    pendingNameUrl = url;
    ensureProject().then((project) => {
      if (!project) return;
      openNameOverlay(suggestedName);
    });
  }

  if (nameOverlay) {
    nameOverlay.addEventListener("click", (e) => { if (e.target === nameOverlay) closeNameOverlay(); });
    const closeBtn = document.getElementById("nameClipClose");
    if (closeBtn) closeBtn.addEventListener("click", closeNameOverlay);
    const skipBtn = document.getElementById("nameClipSkip");
    if (skipBtn) skipBtn.addEventListener("click", () => {
      // Keep whatever the project is already called; the work is still saved.
      closeNameOverlay();
      showToast("Saved to Projects.");
    });
    const saveBtn = document.getElementById("nameClipSave");
    if (saveBtn) saveBtn.addEventListener("click", () => {
      saveProjectName(nameInput ? nameInput.value : "");
      closeNameOverlay();
      showToast("Saved to Projects.");
    });
    if (nameInput) nameInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") { e.preventDefault(); saveProjectName(nameInput.value); closeNameOverlay(); showToast("Saved to Projects."); }
      if (e.key === "Escape") closeNameOverlay();
    });
  }

  // ---- Score is informational, NOT a publish gate (owner 2026-09-30) --------
  // Owner asked: "once i complete the video, i clicked publish and it told me the
  // video must be scored first to publish to facebook. is this correct?"
  //
  // No. Nothing in the codebase enforces it: /api/growth/publish ->
  // publish_to_platforms never reads quality_score, and no "must be scored" string
  // exists anywhere in the repo. What DID exist is the reminder below, which
  // intercepted the FIRST publish click, scored, and told the user to publish
  // again — which reads exactly like a block, because the first click never
  // published.
  //
  // Publishing now proceeds on the FIRST click. The score still reaches the user
  // via the studio-only badge (#studioScoreBadge, refreshed on video load), so
  // quality stays visible without gating a completed video.

  // Owner 2026-09-25: the "keep my work out of NIBVOK galleries (+20%)" box.
  // Ticking it purchases the account-level opt-out — an ACCOUNT setting, not a
  // per-publish tag, because the owner's wording is "keep their work from our
  // galleries". The price and the confirmation both come from the server: the
  // first tick quotes, the confirmation buys with confirmed=true. Unticking is
  // not a refund and does not silently undo a purchase; the server keeps the
  // record and the UI says so.
  (function initGalleryOptout() {
    const box = document.getElementById("galleryOptout");
    if (!box) return;
    let purchased = false;
    box.addEventListener("change", function () {
      if (!this.checked) {
        if (purchased) {
          this.checked = true;
          showToast("Your account is opted out of NIBVOK galleries. That purchase is not refundable here — contact support if you want it removed.");
        }
        return;
      }
      videoRequest("/api/creator/gallery-consent/opt-out/quote").then((r) => {
        const d = r.data || {};
        if (!r.ok || d.final_price_usd == null) {
          showToast("Could not price the gallery opt-out right now.");
          this.checked = false;
          return;
        }
        const msg =
          `Keep your work out of NIBVOK galleries for +${d.surcharge_pct}%? ` +
          `$${Number(d.standard_price_usd).toFixed(2)} standard becomes ` +
          `$${Number(d.final_price_usd).toFixed(2)} (${d.tokens_needed} tokens).`;
        const self = this;
        inlineConfirm(msg, () => {
          videoRequest("/api/creator/gallery-consent/opt-out/purchase?confirmed=true", { method: "POST" }).then((buy) => {
            if (buy.ok && buy.data && buy.data.success) {
              purchased = true;
              self.checked = true;
              const b = buy.data;
              showToast(b.already_purchased
                ? "Your account was already opted out of NIBVOK galleries."
                : `Opted out of NIBVOK galleries — ${b.charged_tokens} token(s) ($${Number(b.disclosure.final_price_usd).toFixed(2)}).`);
            } else {
              self.checked = false;
              showToast(serverError(buy) || "The opt-out could not be purchased.");
            }
          });
        });
      });
    });
  })();

  console.log("NIBVOK Creative Studio loaded");
});
