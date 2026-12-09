/* nibvok-chat.js — NIBVOK Chat v1 (Phase 1) — the FACE.
 *
 * Conventions matched to the established AI-chat faces (owner 2026-10-11: "use the
 * similarities"): left history sidebar + New, a CENTERED content column, user = right
 * bubble, ASSISTANT = plain text, composer pinned bottom (Enter sends), progressive
 * streaming with a caret, and an empty state of greeting + example chips.
 *
 * The DIFFERENCE is the wedge: real data (e.g. our leads) rendered as cards — no
 * general chatbot has first-party data to show.
 *
 * Honesty (R-1/R-18): renders ONLY what the server sends; an `error` event is shown
 * as-is, never a fabricated reply; nothing charged on an unconfigured lane.
 * Auth: Bearer token (localStorage) — same as frontend/js/studio.js.
 */
(function () {
  "use strict";

  var API = "";
  var state = { convId: null, threads: [], streaming: false, guest: false };

  function el(id) { return document.getElementById(id); }
  function col() { return el("chatCol") || el("chatLog"); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function authHeaders() {
    var h = { "Content-Type": "application/json" };
    var t = "";
    try { t = localStorage.getItem("nibvok_token") || ""; } catch (e) {}
    if (t) { h.Authorization = "Bearer " + t; }
    return h;
  }
  function goToLogin() { window.location.href = "/login.html"; }

  // OWNER SPEC 2026-10-12: "they land in real chat, but to use they must sign up."
  // A GUEST sees the real chat shell; the sign-up gate fires on SEND, never on load.
  function gateGuest() {
    var n = el("guestGate");
    if (n) { n.hidden = false; try { n.scrollIntoView({ block: "nearest" }); } catch (e) {} }
  }
  function scrollDown() { var b = el("chatLog"); if (b) b.scrollTop = b.scrollHeight; }

  // Resizable sidebar: drag the handle on the rail's right edge; width persists.
  function wireResize() {
    var shell = el("ncShell"), handle = el("ncResize");
    if (!shell || !handle) return;
    var saved = "";
    try { saved = localStorage.getItem("nibvok_side_w") || ""; } catch (e) {}
    if (/^\d{2,4}$/.test(saved)) shell.style.setProperty("--side-w", Math.min(520, Math.max(200, +saved)) + "px");
    var dragging = false;
    function onMove(e) { if (dragging) shell.style.setProperty("--side-w", Math.min(520, Math.max(200, e.clientX)) + "px"); }
    function onUp() {
      if (!dragging) return;
      dragging = false; document.body.classList.remove("nc-resizing");
      var w = parseInt(getComputedStyle(shell).getPropertyValue("--side-w"), 10) || 264;
      try { localStorage.setItem("nibvok_side_w", String(w)); } catch (e) {}
      document.removeEventListener("mousemove", onMove); document.removeEventListener("mouseup", onUp);
    }
    handle.addEventListener("mousedown", function (e) {
      e.preventDefault(); dragging = true; document.body.classList.add("nc-resizing");
      document.addEventListener("mousemove", onMove); document.addEventListener("mouseup", onUp);
    });
    handle.addEventListener("dblclick", function () {
      shell.style.setProperty("--side-w", "264px");
      try { localStorage.setItem("nibvok_side_w", "264"); } catch (e) {}
    });
  }

  // RIGHT rail resize (owner 2026-10-12): drag the rail's LEFT edge, same idiom as
  // wireResize(). The rail GROWS as the pointer moves LEFT, so width = innerWidth - x.
  // Persists to nibvok_right_w and clamps to 240-560px; dblclick resets to 320px.
  function wireRightResize() {
    var shell = el("ncShell"), handle = el("ncResizeR");
    if (!shell || !handle) return;
    var saved = "";
    try { saved = localStorage.getItem("nibvok_right_w") || ""; } catch (e) {}
    if (/^\d{2,4}$/.test(saved)) shell.style.setProperty("--right-w", Math.min(560, Math.max(240, +saved)) + "px");
    var dragging = false;
    function clamp(w) { return Math.min(560, Math.max(240, w)); }
    function onMove(e) {
      if (dragging) shell.style.setProperty("--right-w", clamp(window.innerWidth - e.clientX) + "px");
    }
    function onUp() {
      if (!dragging) return;
      dragging = false; document.body.classList.remove("nc-resizing-r");
      var w = parseInt(getComputedStyle(shell).getPropertyValue("--right-w"), 10) || 320;
      try { localStorage.setItem("nibvok_right_w", String(w)); } catch (e) {}
      document.removeEventListener("mousemove", onMove); document.removeEventListener("mouseup", onUp);
    }
    handle.addEventListener("mousedown", function (e) {
      e.preventDefault(); dragging = true; document.body.classList.add("nc-resizing-r");
      document.addEventListener("mousemove", onMove); document.addEventListener("mouseup", onUp);
    });
    handle.addEventListener("dblclick", function () {
      shell.style.setProperty("--right-w", "320px");
      try { localStorage.setItem("nibvok_right_w", "320"); } catch (e) {}
    });
  }

  // OFF-CANVAS DRAWER (owner 2026-10-12: "Mobile: chat box should be at the top. All
  // others should be on a hamburger menu."). At <=820px the sidebar is a drawer opened
  // by the top-bar hamburger; the backdrop, Escape, and any link (or thread pick) inside
  // it close it. On desktop these handlers are inert — the burger is display:none and the
  // backdrop never paints — so the normal sidebar column is unchanged.
  function wireDrawer() {
    var burger = el("ncBurger"), side = el("ncSide"), back = el("ncBackdrop");
    if (!burger || !side) return;
    function setOpen(open) {
      side.classList.toggle("is-open", open);
      burger.setAttribute("aria-expanded", open ? "true" : "false");
      burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      if (back) back.hidden = !open;
    }
    function isOpen() { return side.classList.contains("is-open"); }
    burger.addEventListener("click", function (e) {
      e.stopPropagation();
      setOpen(!isOpen());
    });
    if (back) back.addEventListener("click", function () { setOpen(false); });
    // Escape closes the drawer (guarded so it never fights the other Esc handlers when closed).
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && isOpen()) setOpen(false);
    });
    // A navigation link, or picking a thread, dismisses the drawer so the chat is visible.
    side.addEventListener("click", function (e) {
      var t = e.target;
      var hit = (t && t.closest) ? (t.closest("a[href]") || t.closest(".nc-thread")) : null;
      if (hit && isOpen()) setOpen(false);
    });
  }

  // ---------------------------------------------------------------- threads
  function renderThreads() {
    var list = el("threadList");
    if (!list) return;
    if (!state.threads.length) {
      list.innerHTML = '<li class="nc-empty">No conversations yet.</li>';
      return;
    }
    list.innerHTML = state.threads.map(function (c) {
      var active = String(c.id) === String(state.convId) ? " is-active" : "";
      return '<li><button type="button" class="nc-thread' + active + '" data-conv="' + esc(c.id) + '">' +
        '<span class="nc-thread-title">' + esc(c.title || ("Chat " + c.id) + "") + "</span></button></li>";
    }).join("");
    list.querySelectorAll("[data-conv]").forEach(function (b) {
      b.addEventListener("click", function () { openThread(Number(b.getAttribute("data-conv"))); });
    });
  }

  function loadThreads() {
    return fetch(API + "/api/chat/conversations", { headers: authHeaders() })
      .then(function (r) { if (r.status === 401) { if (!state.guest) { goToLogin(); } return null; } return r.ok ? r.json() : { conversations: [] }; })
      .then(function (d) { if (d) { state.threads = d.conversations || []; renderThreads(); } })
      .catch(function () {});
  }

  // ---------------------------------------------------------------- messages
  var EMPTY_HTML = "";   // captured from the page's #chatCol at load (thesis/wedge/honest state)

  function clearThread() {
    var c = col();
    if (c) { c.innerHTML = EMPTY_HTML; wireChips(); }
  }

  // Tokens-remaining meter (the Gumloop-style bar). Server value only; never fabricated.
  function setMeter(n) {
    if (n == null || isNaN(Number(n))) return;
    var m = el("tokMeter"), bar = el("tokBar");
    var v = Math.max(0, Number(n));
    if (m) m.textContent = v.toLocaleString();
    if (bar) bar.style.width = Math.min(100, v > 0 ? 100 : 0) + "%";  // full while any remain
  }

  function wireChips() {
    var c = col(); if (!c) return;
    c.querySelectorAll(".nc-chip").forEach(function (b) {
      b.addEventListener("click", function () {
        var i = el("msgInput");
        if (i) { i.value = b.getAttribute("data-say") || ""; i.focus(); }
        send();
      });
    });
  }

  // The NIBVOK man (owner 2026-10-12) — the assistant avatar, and the figure that
  // "buffers" at the LEFT of the conversation while a turn is in flight.
  var MASCOT_SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true" focusable="false">' +
    '<rect x="2" y="2" width="60" height="60" rx="15" fill="#3034F4"/>' +
    '<path fill="#FFFFFF" d="M17,47 L17,17 L22,17 L42,37.5 L42,17 L47,17 L47,47 L42,47 L22,26.5 L22,47 Z"/>' +
    '<circle cx="23" cy="10.8" r="3.6" fill="#FFFFFF"/>' +
    '<circle cx="41" cy="10.8" r="3.6" fill="#FFFFFF"/>' +
    '<path d="M23,51 Q32,59.5 41,51" fill="none" stroke="#FFFFFF" stroke-width="3.6" stroke-linecap="round"/>' +
    '</svg>';

  // Owner 2026-10-12: the BUFFER is the "walking N" — the same mark as the load
  // intro (#ncIntro), CLONED so there is ONE source for the figure. The clone keeps
  // the .nc-walk classes, so the walk loop runs while this node is in the DOM and
  // stops the moment the turn removes it (no timers, nothing to leak).
  function walkSvgHTML() {
    var src = document.querySelector("#ncIntro .nc-walk svg");
    return src ? src.outerHTML : MASCOT_SVG;   // honest fallback if the intro is absent
  }

  function thinkingBubble() {
    var box = col();
    var d = document.createElement("div");
    d.className = "nc-msg nc-ai nc-think";
    d.innerHTML = '<span class="nc-walk" aria-hidden="true">' + walkSvgHTML() + "</span>" +
      '<div class="nc-dots" aria-label="thinking"><i></i><i></i><i></i></div>';
    box.appendChild(d); scrollDown();
    return d;
  }

  function bubble(role, text) {
    var box = col();
    var d = document.createElement("div");
    d.className = "nc-msg " + (role === "user" ? "nc-user" : role === "tool" ? "nc-tool" : "nc-ai");
    d.innerHTML = (role === "ai" ? '<div class="nc-avatar" aria-hidden="true">' + MASCOT_SVG + "</div>" : "") +
      '<div class="nc-bubble">' + esc(text) + "</div>";
    box.appendChild(d);
    scrollDown();
    return d;
  }

  function leadsCards(leads) {    var box = col();
    var wrap = document.createElement("div");
    wrap.className = "nc-msg nc-tool";
    if (!leads || !leads.length) {
      wrap.innerHTML = '<div class="nc-bubble">No matching leads.</div>';
      box.appendChild(wrap); scrollDown(); return;
    }
    wrap.innerHTML = '<div class="nc-cards">' + leads.map(function (l) {
      var name = l.full_name || l.username || "(no name)";
      var meta = [l.platform ? String(l.platform).replace("Platform.", "") : "", l.source || ""].filter(Boolean).join(" · ");
      return '<div class="nc-card">' +
        '<div class="nc-card-name">' + esc(name) + "</div>" +
        (l.email ? '<div class="nc-card-line">' + esc(l.email) + "</div>" : "") +
        (meta ? '<div class="nc-card-meta">' + esc(meta) + "</div>" : "") +
        "</div>";
    }).join("") + "</div>";
    box.appendChild(wrap); scrollDown();
  }

  // Phase 2a: render the image the tool actually returned (or an honest line if it didn't).
  function imageResult(d) {
    var box = col();
    var wrap = document.createElement("div");
    wrap.className = "nc-msg nc-tool";
    if (d.image_url) {
      var alt = esc(d.prompt || "generated image");
      wrap.innerHTML = '<div class="nc-imgwrap"><img class="nc-img" src="' + esc(d.image_url) + '" alt="' + alt + '" loading="lazy" />' +
        '<div class="nc-imgcap">' + alt + "</div></div>";
    } else {
      var msg = d.message || d.error || "The render did not complete.";
      wrap.innerHTML = '<div class="nc-bubble">⚠ ' + esc(msg) + "</div>";
    }
    box.appendChild(wrap); scrollDown();
  }

  // Phase 2b: OCR — the REAL extracted text (or an honest "no readable text").
  function ocrResult(d) {
    var box = col();
    var wrap = document.createElement("div");
    wrap.className = "nc-msg nc-tool";
    if (d.ok && d.found) {
      wrap.innerHTML = '<div class="nc-codecard"><div class="nc-codecap">Text from ' +
        esc(d.name_file || "the file") + (d.truncated ? " (first part)" : "") +
        '</div><pre class="nc-code">' + esc(d.text || "") + "</pre></div>";
    } else if (d.ok) {
      wrap.innerHTML = '<div class="nc-bubble">📄 ' + esc(d.message || "No readable text found in this file.") + "</div>";
    } else {
      wrap.innerHTML = '<div class="nc-bubble">⚠ ' + esc(d.message || d.error || "OCR failed.") + "</div>";
    }
    box.appendChild(wrap); scrollDown();
  }

  // Phase 2b: video — the REAL clip the tool returned (or an honest line if it didn't).
  function videoResult(d) {
    var box = col();
    var wrap = document.createElement("div");
    wrap.className = "nc-msg nc-tool";
    if (d.video_url) {
      wrap.innerHTML = '<div class="nc-vidwrap"><video class="nc-video" src="' + esc(d.video_url) +
        '" controls playsinline preload="metadata"></video><div class="nc-imgcap">' +
        esc(d.prompt || "generated video") + "</div></div>";
    } else if (d.ok) {
      wrap.innerHTML = '<div class="nc-bubble">🎬 ' + esc(d.message || "The video is still rendering.") + "</div>";
    } else {
      wrap.innerHTML = '<div class="nc-bubble">⚠ ' + esc(d.message || d.error || "The render did not complete.") + "</div>";
    }
    box.appendChild(wrap); scrollDown();
  }

  // ---- Download .zip for generated code (owner 2026-10-12: "DO THE ZIP THING").
  // A minimal STORE-ONLY zip writer (method 0, no compression, no dependency): the
  // archive holds ONLY the code the user actually generated — one file, nothing else.
  var CRC_TABLE = (function () {
    var t = new Uint32Array(256);
    for (var n = 0; n < 256; n++) {
      var c = n;
      for (var k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
      t[n] = c >>> 0;
    }
    return t;
  })();
  function crc32(bytes) {
    var c = 0xFFFFFFFF;
    for (var i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xFF] ^ (c >>> 8);
    return (c ^ 0xFFFFFFFF) >>> 0;
  }
  var LANG_EXT = { python: "py", py: "py", javascript: "js", js: "js", node: "js", typescript: "ts",
    ts: "ts", bash: "sh", sh: "sh", shell: "sh", zsh: "sh", sql: "sql", html: "html", css: "css",
    json: "json", yaml: "yml", yml: "yml", xml: "xml", go: "go", rust: "rs", java: "java",
    kotlin: "kt", swift: "swift", c: "c", cpp: "cpp", "c++": "cpp", csharp: "cs", "c#": "cs",
    ruby: "rb", php: "php", perl: "pl", r: "r", markdown: "md", md: "md", text: "txt" };
  function codeFilename(d) {
    var ext = LANG_EXT[String(d.language || "").toLowerCase()] || "txt";
    return ext === "sql" ? "query.sql" : "script." + ext;
  }
  function zipStore(filename, text) {
    var enc = new TextEncoder();
    var data = enc.encode(text || "");
    var nm = enc.encode(filename);
    var crc = crc32(data), size = data.length;
    var lh = new Uint8Array(30 + nm.length), lv = new DataView(lh.buffer);
    lv.setUint32(0, 0x04034b50, true); lv.setUint16(4, 20, true); lv.setUint16(6, 0x0800, true);
    lv.setUint16(8, 0, true); lv.setUint16(10, 0, true); lv.setUint16(12, 0, true);
    lv.setUint32(14, crc, true); lv.setUint32(18, size, true); lv.setUint32(22, size, true);
    lv.setUint16(26, nm.length, true); lv.setUint16(28, 0, true); lh.set(nm, 30);
    var cd = new Uint8Array(46 + nm.length), cv = new DataView(cd.buffer);
    cv.setUint32(0, 0x02014b50, true); cv.setUint16(4, 20, true); cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true); cv.setUint16(10, 0, true); cv.setUint16(12, 0, true);
    cv.setUint16(14, 0, true); cv.setUint32(16, crc, true); cv.setUint32(20, size, true);
    cv.setUint32(24, size, true); cv.setUint16(28, nm.length, true); cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true); cv.setUint16(34, 0, true); cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true); cv.setUint32(42, 0, true); cd.set(nm, 46);
    var eo = new Uint8Array(22), ev = new DataView(eo.buffer);
    ev.setUint32(0, 0x06054b50, true); ev.setUint16(8, 1, true); ev.setUint16(10, 1, true);
    ev.setUint32(12, cd.length, true); ev.setUint32(16, lh.length + data.length, true);
    ev.setUint16(20, 0, true);
    return new Blob([lh, data, cd, eo], { type: "application/zip" });
  }
  function downloadZip(filename, text) {
    try {
      var blob = zipStore(filename, text);
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url; a.download = filename.replace(/\.[^.]*$/, "") + ".zip";
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
    } catch (e) { /* an export that cannot be built must not break the thread */ }
  }

  // Phase 2b: code — the REAL generated code, shown as text. It was NOT executed, and the
  // caption says so (the honesty label is load-bearing, not decoration). A Download .zip
  // button beside it packages exactly this code, and nothing else.
  function codeResult(d) {
    var box = col();
    var wrap = document.createElement("div");
    wrap.className = "nc-msg nc-tool";
    if (d.ok && d.code) {
      wrap.innerHTML = '<div class="nc-codecard"><div class="nc-codecap"><span>' +
        esc(d.language || "code") + ' · not executed</span>' +
        '<button type="button" class="nc-zipbtn"><i class="fas fa-download" aria-hidden="true"></i> Download .zip</button>' +
        '</div><pre class="nc-code">' + esc(d.code) + '</pre>' +
        '<div class="nc-codenote">You run this on your own machine — NIBVOK doesn\u2019t execute it.</div></div>';
      var zb = wrap.querySelector(".nc-zipbtn");
      if (zb) zb.addEventListener("click", function () { downloadZip(codeFilename(d), d.code); });
    } else {
      wrap.innerHTML = '<div class="nc-bubble">⚠ ' + esc(d.message || d.error || "No code was produced.") + "</div>";
    }
    box.appendChild(wrap); scrollDown();
  }

  // ---- Download bytes for the FREE export plugs (owner 2026-10-12) -----------
  // The server produced the file bytes; the browser only SAVES them. Nothing is
  // built or invented client-side (R-1) — a CSV/markdown/RTF is saved verbatim, and
  // a .xlsx is base64-decoded byte-for-byte.
  function b64Bytes(b64) {
    try {
      var bin = atob(b64 || ""), a = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i);
      return a;
    } catch (e) { return null; }
  }
  function saveBytes(filename, parts, mime) {
    try {
      var blob = new Blob(parts, { type: mime || "application/octet-stream" });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url; a.download = filename;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
      return true;
    } catch (e) { return false; }  // a download that cannot be built must not break the thread
  }

  // ---------------------------------------------------------------- FREE PLUGS
  // Owner 2026-10-12: a VARIETY of FREE plugs are wired into the chat (hook score /
  // rewrite / ideas, name ideas, the calculators, the licence + legal-form lookups and
  // a text-stat utility). Each renderer shows ONLY the server's own payload (`d.plug`) —
  // R-1: nothing is computed or invented client-side. An ok:false plug renders its
  // HONEST message and never a made-up result.
  function plugWrap(title) {
    var box = col();
    var wrap = document.createElement("div");
    wrap.className = "nc-msg nc-tool";
    var card = document.createElement("div");
    card.className = "nc-codecard nc-plugcard";
    card.innerHTML = '<div class="nc-codecap"><span>' + esc(title) + "</span></div>" +
      '<div class="nc-plug-pad"></div>';
    wrap.appendChild(card);
    box.appendChild(wrap); scrollDown();
    return card.querySelector(".nc-plug-pad");
  }

  function plugFail(p) {
    var box = col();
    var wrap = document.createElement("div");
    wrap.className = "nc-msg nc-tool";
    wrap.innerHTML = '<div class="nc-bubble">\u26a0 ' +
      esc(p.message || p.error || "That plug could not run.") + "</div>";
    box.appendChild(wrap); scrollDown();
  }

  function plugList(items) {
    if (!items || !items.length) return "";
    return '<ul class="nc-plug-list">' + items.map(function (x) {
      return "<li>" + esc(x) + "</li>";
    }).join("") + "</ul>";
  }

  function plugKV(rows) {
    return '<div class="nc-plug-kv">' + rows.map(function (r) {
      return '<div class="nc-kv-row"><span class="nc-kv-k">' + esc(r[0]) +
        '</span><span class="nc-kv-v">' + esc(r[1]) + "</span></div>";
    }).join("") + "</div>";
  }

  var PLUG_RENDERERS = {
    hook_score: function (p) {
      if (!p.ok) return plugFail(p);
      plugWrap("Hook strength \u00b7 structural fit").innerHTML =
        '<div class="nc-score"><b>' + esc(p.score) + '</b><span>/100</span></div>' +
        '<div class="nc-score-verdict">' + esc(p.verdict || "") + "</div>" +
        plugKV([["Framework", p.framework || "no clear match"],
                ["Niche", p.niche || "no strong signal"]]) +
        plugList(p.feedback) +
        '<div class="nc-codenote">' +
        esc(p.not_measured || "Structural fit only \u2014 not a performance prediction.") + "</div>";
    },
    hook_rewrite: function (p) {
      if (!p.ok) return plugFail(p);
      var pad = plugWrap(p.changed ? "Hook rewrite \u00b7 structural" : "Hook rewrite \u00b7 unchanged");
      var body = p.changed && p.rewritten
        ? '<div class="nc-plug-before">' + esc(p.original || "") + "</div>" +
          '<div class="nc-plug-after">' + esc(p.rewritten) + "</div>"
        : '<div class="nc-plug-after">' + esc(p.rewritten || p.original || "") + "</div>";
      body += plugKV([["Framework", p.framework || ""],
                     ["Structural fit", String(p.score_before) + " \u2192 " + String(p.score_after)]]);
      body += plugList(p.why);
      pad.innerHTML = body + '<div class="nc-codenote">' +
        esc((p.limitations || [])[0] || "Structure only \u2014 read it before you post it.") + "</div>";
    },
    hook_ideas: function (p) {
      if (!p.ok) return plugFail(p);
      plugWrap("Hook ideas \u00b7 " + (p.topic || "")).innerHTML =
        (p.ideas || []).map(function (i) {
          return '<div class="nc-idea"><span class="nc-idea-fw">' + esc(i.framework) +
            '</span><div class="nc-idea-hook">' + esc(i.hook) + "</div></div>";
        }).join("") + '<div class="nc-codenote">' +
        esc((p.limitations || [])[0] || "Corpus shapes only \u2014 not a performance prediction.") + "</div>";
    },
    name_ideas: function (p) {
      if (!p.ok) return plugFail(p);
      plugWrap("Name ideas \u00b7 " + (p.niche || "")).innerHTML =
        '<div class="nc-plug-chips">' + (p.names || []).map(function (n) {
          return '<span class="nc-namechip">' + esc(n) + "</span>";
        }).join("") + "</div>" + plugKV([["Seed", String(p.seed)]]) +
        '<div class="nc-codenote">' + esc(p.note || "") + "</div>";
    },
    engagement_rate: function (p) {
      if (!p.ok) return plugFail(p);
      plugWrap("Engagement rate").innerHTML =
        '<div class="nc-score"><b>' + esc(p.engagement_rate_pct) + '</b><span>%</span></div>' +
        '<div class="nc-score-verdict">' + esc(p.band_label || "") + "</div>" +
        plugKV([["Total engagement", String(p.total_engagement)],
                ["Per post", String(p.per_post_pct) + "%"]]) +
        '<div class="nc-codenote">' + esc(p.formula || "") + " " + esc(p.benchmark_note || "") + "</div>";
    },
    break_even: function (p) {
      if (!p.ok) return plugFail(p);
      var head = p.feasible
        ? '<div class="nc-score"><b>' + esc(p.units_to_break_even) + '</b><span> units</span></div>'
        : '<div class="nc-score"><b>\u2014</b><span> not reachable</span></div>';
      plugWrap("Break-even").innerHTML = head +
        '<div class="nc-score-verdict">' + esc(p.reading || "") + "</div>" +
        plugKV([["Contribution / unit", String(p.contribution_margin_per_unit)]]) +
        '<div class="nc-codenote">' + esc(p.formula || "") + "</div>";
    },
    sponsorship_rate: function (p) {
      if (!p.ok) return plugFail(p);
      var r = p.estimated_range || {};
      plugWrap("Sponsorship range").innerHTML =
        '<div class="nc-score"><b>' + esc(r.currency || "$") + " " + esc(r.low) + "\u2013" + esc(r.high) +
        '</b><span> / post</span></div>' +
        '<div class="nc-score-verdict">A negotiation starting range, not a price.</div>' +
        plugKV([["Midpoint", (r.currency || "$") + " " + p.midpoint],
                ["Platform", ((p.inputs || {}).platform || "")]]) +
        '<div class="nc-codenote">' + esc(p.disclaimer || "") + "</div>";
    },
    license_finder: function (p) {
      if (!p.ok) return plugFail(p);
      var pad = plugWrap("Business licence lookup" + (p.mapped ? " \u00b7 " + (p.state || "") : " \u00b7 unmapped"));
      var body = "";
      if (p.mapped) {
        body = plugKV([["State", p.state_name || p.state || ""],
                       ["Category", (p.category || {}).label || ""]]);
        var portal = p.portal || {};
        if (portal.url) {
          body += '<div class="nc-plug-link"><a href="' + esc(portal.url) + '" target="_blank" rel="noopener">' +
            esc(portal.name || "Official state portal") + "</a></div>";
        }
        body += plugList(((p.category || {}).typical_requirements || []).map(function (i) {
          return i.requirement + " (" + i.layer + ")";
        }));
      } else {
        body = '<div class="nc-plug-before">' + esc(p.reason || "") + "</div>";
      }
      pad.innerHTML = body + '<div class="nc-codenote">' +
        esc(p.no_registry_lookup || p.disclaimer || "") + "</div>";
    },
    legal_forms: function (p) {
      if (!p.ok) return plugFail(p);
      var pad = plugWrap("Legal forms library" + (p.found === false ? " \u00b7 no match" : ""));
      if (p.found === false) {
        pad.innerHTML = '<div class="nc-plug-before">' + esc(p.message || "") + "</div>";
        return;
      }
      pad.innerHTML = (p.forms || []).map(function (f) {
        return '<div class="nc-form-row"><div class="nc-form-name">' + esc(f.name) + '</div>' +
          '<div class="nc-card-meta">' + esc(f.category || "") +
          (f.source ? " \u00b7 " + esc(f.source) : "") + "</div>" +
          (f.blank_source_url ? '<a class="nc-plug-link-sm" href="' + esc(f.blank_source_url) +
            '" target="_blank" rel="noopener">Official blank form</a>' : "") + "</div>";
      }).join("") + plugList(p.disclaimer ? [p.disclaimer] : []) +
        '<div class="nc-codenote">' + esc(p.note || "") + "</div>";
    },
    text_stats: function (p) {
      if (!p.ok) return plugFail(p);
      plugWrap("Text stats").innerHTML =
        plugKV([["Words", p.words], ["Characters", p.characters],
                ["Characters (no spaces)", p.characters_no_spaces],
                ["Sentences", p.sentences], ["Paragraphs", p.paragraphs],
                ["Reading time", p.reading_time_minutes + " min"]]) +
        '<div class="nc-codenote">Reading time ' + esc(p.reading_basis || "") + ".</div>";
    },
    // ---- FREE CONNECTOR plugs (owner 2026-10-12) --------------------------
    // The read-only connector layer surfaced in chat. Each renders ONLY the
    // server's own payload (R-1): real items / API fields or the honest message.
    rss: function (p) {
      if (!p.ok) return plugFail(p);
      var items = p.items || [];
      var pad = plugWrap("RSS feed" + (p.feed_title ? " \u00b7 " + p.feed_title : ""));
      if (!items.length) {
        pad.innerHTML = '<div class="nc-plug-before">The feed returned no items.</div>';
        return;
      }
      pad.innerHTML = items.map(function (it) {
        var t = it.title || it.link || "(untitled)";
        return '<div class="nc-form-row">' +
          (it.link
            ? '<a class="nc-plug-link-sm" href="' + esc(it.link) + '" target="_blank" rel="noopener">' + esc(t) + "</a>"
            : '<div class="nc-form-name">' + esc(t) + "</div>") +
          (it.date ? '<div class="nc-card-meta">' + esc(it.date) + "</div>" : "") +
          "</div>";
      }).join("") + '<div class="nc-codenote">' +
        esc(String(p.count != null ? p.count : items.length)) + " item(s) from the feed" +
        (p.truncated ? " (truncated)" : "") + ".</div>";
    },
    github: function (p) {
      if (!p.ok) return plugFail(p);
      var kind = p.kind || "repo";
      var pad = plugWrap("GitHub" + (kind !== "repo" ? " \u00b7 " + kind : "") +
                         (p.target ? " \u00b7 " + p.target : ""));
      var body = "";
      if (kind === "repo") {
        body = plugKV([["Repo", p.full_name || p.target || ""],
                       ["Stars", String(p.stars != null ? p.stars : "")],
                       ["Forks", String(p.forks != null ? p.forks : "")],
                       ["Open issues", String(p.open_issues != null ? p.open_issues : "")],
                       ["Language", p.language || "\u2014"]]);
        if (p.description) body += '<div class="nc-plug-before">' + esc(p.description) + "</div>";
      } else if (kind === "user") {
        body = plugKV([["User", p.login || p.target || ""], ["Name", p.name || "\u2014"],
                       ["Public repos", String(p.public_repos != null ? p.public_repos : "")],
                       ["Followers", String(p.followers != null ? p.followers : "")],
                       ["Following", String(p.following != null ? p.following : "")]]);
        if (p.bio) body += '<div class="nc-plug-before">' + esc(p.bio) + "</div>";
      } else {
        var its = p.items || [];
        body = its.length
          ? its.map(function (it) {
              var line = it.title || it.message || it.link || "(untitled)";
              var meta = [it.number != null ? "#" + it.number : "", it.sha || "",
                it.author || it.opened_by || "", it.date || it.created_at || ""]
                .filter(Boolean).join(" \u00b7 ");
              return '<div class="nc-form-row"><div class="nc-form-name">' + esc(line) + "</div>" +
                (meta ? '<div class="nc-card-meta">' + esc(meta) + "</div>" : "") + "</div>";
            }).join("")
          : '<div class="nc-plug-before">None returned.</div>';
      }
      if (p.html_url) {
        body += '<div class="nc-plug-link"><a href="' + esc(p.html_url) +
          '" target="_blank" rel="noopener">Open on GitHub</a></div>';
      }
      if (p.credential_warning) {
        body += '<div class="nc-codenote">' + esc(p.credential_warning) + "</div>";
      }
      pad.innerHTML = body;
    },
    courtlistener: function (p) {
      if (!p.ok) return plugFail(p);
      var rows = p.results || [];
      var pad = plugWrap("Court opinions" + (p.query ? " \u00b7 " + p.query : ""));
      if (!rows.length) {
        pad.innerHTML = '<div class="nc-plug-before">No matching opinions on CourtListener.</div>';
        return;
      }
      pad.innerHTML = rows.map(function (c) {
        var meta = [c.court || "", c.date_filed || ""].filter(Boolean).join(" \u00b7 ");
        return '<div class="nc-form-row">' +
          '<div class="nc-form-name">' + esc(c.case_name || "(unnamed case)") + "</div>" +
          (meta ? '<div class="nc-card-meta">' + esc(meta) + "</div>" : "") +
          (c.url ? '<a class="nc-plug-link-sm" href="' + esc(c.url) +
            '" target="_blank" rel="noopener">View opinion</a>' : "") +
          "</div>";
      }).join("") + '<div class="nc-codenote">' +
        esc(String(p.count != null ? p.count : rows.length)) + " result(s)" +
        (p.total_count != null ? " of " + esc(String(p.total_count)) : "") +
        " from CourtListener.</div>";
    },
    google_connector: function (p) {
      // Credential-gated: the server sends the REAL reason it did not run. Never faked.
      if (p.ok) return plugFail(p);
      plugWrap("Google \u00b7 not configured").innerHTML =
        '<div class="nc-plug-before">' +
        esc(p.message || "This Google connector is not configured.") + "</div>" +
        (p.credential_required
          ? plugKV([["Needs", (p.credential_required || []).join(", ")]])
          : "") +
        '<div class="nc-codenote">No request was made and no data was invented.</div>';
    },

    // ---- OFFICE plugs (owner 2026-10-12): email / calendar / phone ----------
    // Each renders ONLY the server's own payload (`d.plug`) — R-1: nothing invented
    // client-side. The email picker shows every provider the server named; the phone
    // plug reports the REAL click-to-call readiness and the LOCAL call-log entry.
    email_check: function (p) {
      var pad = plugWrap("Email" + (p.connected ? "" : " \u00b7 not connected"));
      var body = "";
      if (!p.connected) {
        body = '<div class="nc-plug-before">' + esc(p.message || "No mailbox connected yet.") + "</div>";
        if (p.providers && p.providers.length) {
          body += '<div class="nc-plug-chips">' + p.providers.map(function (x) {
            return '<span class="nc-namechip">' + esc(x.name || x.id) + "</span>";
          }).join("") + "</div>";
        }
        body += '<div class="nc-codenote">Pick your provider in the Business Suite \u2014 Gmail / Outlook link by OAuth; the rest by app password.</div>';
        pad.innerHTML = body; return;
      }
      body = plugKV([["Mailboxes", String((p.mailboxes || []).length)],
                     ["Unread", String(p.unread || 0)],
                     ["Recent shown", String(p.count || 0)]]);
      body += (p.recent || []).slice(0, 8).map(function (m) {
        return '<div class="nc-plug-before"><strong>' + esc(m.subject || "(no subject)") +
          "</strong><br>" + esc(m.from_name || m.from || "") + "</div>";
      }).join("");
      if (p.message) body += '<div class="nc-codenote">' + esc(p.message) + "</div>";
      pad.innerHTML = body;
    },
    calendar_agenda: function (p) {
      if (!p.ok) return plugFail(p);
      var pad = plugWrap("Calendar \u00b7 next " + (((p.window || {}).days) || "") + " days");
      var evs = p.events || [];
      var body = evs.length
        ? plugList(evs.slice(0, 20).map(function (e) {
            return String(e.start || "").slice(0, 16).replace("T", " ") + "  " + (e.title || "(untitled)");
          }))
        : '<div class="nc-plug-before">' + esc((p.readiness || {}).message || "No events in this window.") + "</div>";
      pad.innerHTML = body;
    },
    phone_call: function (p) {
      var pad = plugWrap("Call \u00b7 " + (p.number || ""));
      pad.innerHTML = plugKV([["Number", p.number || ""],
                              ["Contact", p.name || "\u2014"],
                              ["Log", (p.logged && p.logged.ok) ? ("#" + p.logged.id) : "not logged"],
                              ["Live calling", p.can_call ? "ready" : "not set up"]]) +
        '<div class="nc-codenote">' + esc(p.message || (p.can_call ? "Ready to call." : "")) + "</div>";
    },
    phone_contact: function (p) {
      var pad = plugWrap("Contact \u00b7 " + (p.name || ""));
      pad.innerHTML = plugKV([["Name", p.name || ""], ["Email", p.email || ""],
                              ["Number", p.number || "\u2014"]]) +
        '<div class="nc-codenote">' + esc(p.message || "") + "</div>";
    },

    // ---- FREE EXPORT plugs (owner 2026-10-12): table / document downloads ----
    // The renderer shows ONLY the server's own payload (`d.plug`) and offers a
    // Download button that saves the server's REAL bytes. R-1: no client-side
    // invention. An ok:false plug shows its honest message and no download.
    make_table: function (p) {
      if (!p.ok) return plugFail(p);
      var cols = p.columns || [], rows = p.rows || [];
      var pad = plugWrap("Table \u00b7 " + rows.length + " row" + (rows.length === 1 ? "" : "s"));
      var head = '<div class="nc-dlrow">' +
        '<button type="button" class="nc-zipbtn nc-dlcsv"><i class="fas fa-download" aria-hidden="true"></i> Download CSV</button>' +
        (p.xlsx_available
          ? '<button type="button" class="nc-zipbtn nc-dlxlsx"><i class="fas fa-download" aria-hidden="true"></i> Download Excel</button>'
          : '') +
        '</div>';
      var table = '<div class="nc-tablewrap"><table class="nc-table"><thead><tr>' +
        cols.map(function (c) { return "<th>" + esc(c) + "</th>"; }).join("") +
        "</tr></thead><tbody>" +
        rows.slice(0, 12).map(function (r) {
          return "<tr>" + r.map(function (c) { return "<td>" + esc(c) + "</td>"; }).join("") + "</tr>";
        }).join("") + "</tbody></table></div>";
      var note = '<div class="nc-codenote">' + esc(p.message || "") +
        (p.derived_from === "calculator" ? " Numbers are the calculator\u2019s own output." : "") +
        (rows.length > 12 ? " The download has all " + rows.length + " rows." : "") +
        (p.truncated ? " (Capped for size.)" : "") +
        (p.xlsx_note ? " " + esc(p.xlsx_note) : "") +
        "</div>";
      pad.innerHTML = head + table + note;
      var cb = pad.querySelector(".nc-dlcsv");
      if (cb) cb.addEventListener("click", function () {
        saveBytes(p.filename || "table.csv", [p.csv || ""], "text/csv;charset=utf-8");
      });
      var xb = pad.querySelector(".nc-dlxlsx");
      if (xb) xb.addEventListener("click", function () {
        var b = b64Bytes(p.xlsx_b64);
        if (b) saveBytes(p.xlsx_filename || "table.xlsx", [b],
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
      });
    },
    make_document: function (p) {
      if (!p.ok) return plugFail(p);
      var pad = plugWrap("Document \u00b7 " + String(p.doc_type || "document").replace(/_/g, " "));
      var btns = '<button type="button" class="nc-zipbtn nc-dlmd">.md</button>' +
        '<button type="button" class="nc-zipbtn nc-dltxt">.txt</button>' +
        '<button type="button" class="nc-zipbtn nc-dlrtf">.rtf</button>' +
        (p.docx_available ? '<button type="button" class="nc-zipbtn nc-dldocx">.docx</button>' : "");
      pad.innerHTML = '<div class="nc-dlrow">' + btns + "</div>" +
        '<pre class="nc-code nc-docpre">' + esc((p.md || "").slice(0, 4000)) + "</pre>" +
        '<div class="nc-codenote">' + esc(p.message || "") +
        (p.docx_note ? " " + esc(p.docx_note) : "") +
        ((p.missing_fields || []).length
          ? " Not supplied, so left out: " + esc(p.missing_fields.join(", ")) + "." : "") +
        "</div>";
      var on = function (sel, fn) {
        var b = pad.querySelector(sel);
        if (b) b.addEventListener("click", fn);
      };
      on(".nc-dlmd", function () { saveBytes(p.filename_md || "document.md", [p.md || ""], "text/markdown;charset=utf-8"); });
      on(".nc-dltxt", function () { saveBytes(p.filename_txt || "document.txt", [p.txt || ""], "text/plain;charset=utf-8"); });
      on(".nc-dlrtf", function () { saveBytes(p.filename_rtf || "document.rtf", [p.rtf || ""], "application/rtf"); });
      on(".nc-dldocx", function () {
        var b = b64Bytes(p.docx_b64);
        if (b) saveBytes(p.docx_filename || "document.docx", [b],
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
      });
    }
  };

  function previewVideo(d) {
    var b = pvReset(); if (!b) return;
    var c = document.createElement("div");
    c.className = "nc-pv-card";
    c.innerHTML = d.video_url
      ? '<video class="nc-pv-video" src="' + esc(d.video_url) + '" controls playsinline preload="metadata"></video>' +
        '<div class="nc-pv-cap">' + esc(d.prompt || "Video") + "</div>"
      : '<div class="nc-pv-cap">🎬 ' + esc(d.message || d.error || "video failed") + "</div>";
    b.prepend(c);
  }

  // Right rail: PREVIEWS (owner 2026-10-12). Mirrors what the tools ACTUALLY returned —
  // a render thumbnail or the lead rows — so the artefacts sit beside the chat instead
  // of only in the scrollback. Nothing is invented here; an empty rail says so.
  function pvReset() {
    var b = el("previewBody"); if (!b) return null;
    var e = b.querySelector(".nc-pv-empty"); if (e) e.remove();
    return b;
  }
  function previewImage(d) {
    var b = pvReset(); if (!b) return;
    var c = document.createElement("div");
    c.className = "nc-pv-card";
    c.innerHTML = d.image_url
      ? '<img class="nc-pv-img" src="' + esc(d.image_url) + '" alt="' + esc(d.prompt || "render") + '" loading="lazy" />' +
        '<div class="nc-pv-cap">' + esc(d.prompt || "Render") + "</div>"
      : '<div class="nc-pv-cap">⚠ ' + esc(d.message || d.error || "render failed") + "</div>";
    b.prepend(c);
  }
  function previewLeads(leads) {
    var b = pvReset(); if (!b) return;
    var rows = leads || [];
    var c = document.createElement("div");
    c.className = "nc-pv-card";
    c.innerHTML = '<div class="nc-pv-cap"><strong>' + rows.length + " lead(s)</strong></div>" +
      rows.slice(0, 8).map(function (l) {
        return '<div class="nc-pv-lead">' + esc(l.full_name || l.username || "(no name)") +
          (l.email ? " — " + esc(l.email) : "") + "</div>";
      }).join("");
    b.prepend(c);
  }

  function badge(meta) {
    var b = el("laneBadge");
    if (!b) return;
    var lane = meta.lane === "agent" ? (meta.preview ? "Internal preview" : "Internal lane") : "Client lane";
    b.textContent = lane + " · " + (meta.provider || "?") + " " + (meta.model || "");
    b.classList.toggle("is-client", meta.lane !== "agent");
    b.classList.toggle("is-preview", Boolean(meta.preview));
  }

  function openThread(id) {
    state.convId = id;
    var c = col(); if (c) c.innerHTML = "";
    return fetch(API + "/api/chat/conversations/" + id, { headers: authHeaders() })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (conv) {
        if (!conv) return;
        (conv.messages || []).forEach(function (m) { bubble(m.role === "user" ? "user" : "ai", m.content); });
        renderThreads();
      })
      .catch(function () {});
  }

  function newThread() {
    return fetch(API + "/api/chat/conversations", { method: "POST", headers: authHeaders(), body: "{}" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (c) { if (c && c.id) { state.convId = c.id; clearThread(); return loadThreads(); } })
      .catch(function () {});
  }

  // ---------------------------------------------------------------- streaming
  function setBusy(on) {
    state.streaming = on;
    var b = el("sendBtn");
    if (b) { b.disabled = on; b.innerHTML = on ? "…" : '<i class="fas fa-arrow-up"></i>'; }
  }

  // Owner 2026-10-12: the "+" attach button. Opens a file picker; each chosen file is
  // UPLOADED to POST /api/chat/upload (stored under the caller's own id) and its chip
  // shows the real state — uploading / ready / failed. The turn then sends the returned
  // upload_id, and the server OCRs the stored file. Honest labels only: a chip never
  // says "ready" until the server returned an id.
  function addAttachmentChip(name) {
    var row = el("attachRow"); if (!row) return null;
    var chip = document.createElement("span");
    chip.className = "nc-attach-chip is-uploading";
    chip.setAttribute("data-name", name || "");
    chip.innerHTML = '<i class="fas fa-paperclip" aria-hidden="true"></i>' +
      '<span>' + esc(name || "") + "</span>" +
      '<span class="nc-attach-state">uploading…</span>' +
      '<button type="button" aria-label="Remove">&times;</button>';
    chip.querySelector("button").addEventListener("click", function () {
      chip.remove();
      if (!row.children.length) row.hidden = true;
    });
    row.appendChild(chip);
    row.hidden = false;
    return chip;
  }

  function uploadFiles(files) {
    Array.prototype.forEach.call(files || [], function (f) {
      var chip = addAttachmentChip(f.name);
      var fd = new FormData();
      fd.append("file", f, f.name || "upload");
      var hdr = authHeaders();
      delete hdr["Content-Type"];   // let the browser set the multipart boundary
      fetch(API + "/api/chat/upload", { method: "POST", credentials: "same-origin", headers: hdr, body: fd })
        .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
        .then(function (res) {
          if (!chip) return;
          var state = chip.querySelector(".nc-attach-state");
          var d = res.d || {};
          if (res.ok && d.upload_id) {
            chip.setAttribute("data-upload-id", d.upload_id);
            chip.classList.remove("is-uploading");
            if (state) state.textContent = "ready";
          } else {
            chip.classList.add("is-error");
            chip.classList.remove("is-uploading");
            var msg = (d.detail && d.detail.message) || d.message || (typeof d.detail === "string" ? d.detail : "upload failed");
            if (state) state.textContent = msg;
          }
        })
        .catch(function () {
          if (!chip) return;
          chip.classList.add("is-error");
          chip.classList.remove("is-uploading");
          var state = chip.querySelector(".nc-attach-state");
          if (state) state.textContent = "failed";
        });
    });
  }

  function clearAttachments() {
    var row = el("attachRow"); if (row) { row.innerHTML = ""; row.hidden = true; }
    var fi = el("fileInput"); if (fi) fi.value = "";
  }

  // Owner 2026-10-12 (discoverability): a small "Free plugins" affordance beside the
  // composer. It names what the chat can DO and fills the composer with an editable
  // example — it sends nothing by itself, so the caller can adjust the numbers first.
  // The list is a hint about real server-side plugs, never a claim of an action taken.
  function wirePlugMenu() {
    var btn = el("plugBtn"), menu = el("plugMenu");
    if (!btn || !menu) return;
    function close() { menu.hidden = true; btn.setAttribute("aria-expanded", "false"); }
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      var opening = menu.hidden;
      menu.hidden = !opening;
      btn.setAttribute("aria-expanded", opening ? "true" : "false");
    });
    menu.querySelectorAll(".nc-plugitem").forEach(function (b) {
      b.addEventListener("click", function () {
        var i = el("msgInput");
        if (i) { i.value = b.getAttribute("data-say") || ""; i.focus(); }
        close();
      });
    });
    document.addEventListener("click", function (e) {
      if (!menu.hidden && !menu.contains(e.target) && e.target !== btn) close();
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
  }

  function send() {
    var input = el("msgInput");
    var text = (input.value || "").trim();
    var chipNodes = document.querySelectorAll("#attachRow .nc-attach-chip");
    var names = [], uploadIds = [];
    Array.prototype.forEach.call(chipNodes, function (c) {
      var n = c.getAttribute("data-name"); if (n) names.push(n);
      var u = c.getAttribute("data-upload-id"); if (u) uploadIds.push(u);
    });
    if (names.length) text += (text ? "\n\n" : "") + "[attached: " + names.join(", ") + "]";
    if (!text || state.streaming) return;
    if (state.guest) { gateGuest(); return; }
    var hello = el("ncHello"); if (hello) hello.remove();
    bubble("user", text);
    input.value = "";
    clearAttachments();
    setBusy(true);
    var thinkEl = thinkingBubble();

    // v1 reads the FIRST uploaded file (the server OCRs one document per turn).
    var body = { message: text, conversation_id: state.convId, attachment_id: uploadIds[0] || "" };
    fetch(API + "/api/chat/stream", { method: "POST", credentials: "same-origin", headers: authHeaders(), body: JSON.stringify(body) })
      .then(function (r) {
        if (r.status === 401) { if (thinkEl) { thinkEl.remove(); thinkEl = null; } goToLogin(); setBusy(false); return null; }
        if (r.status === 402) { return r.json().then(function (d) { if (thinkEl) { thinkEl.remove(); thinkEl = null; } bubble("ai", d.message || "Not enough tokens."); setBusy(false); return null; }); }
        if (!r.ok || !r.body) { if (thinkEl) { thinkEl.remove(); thinkEl = null; } bubble("ai", "The chat could not start. Nothing was charged."); setBusy(false); return null; }
        var reader = r.body.getReader(), dec = new TextDecoder(), buf = "", ai = null, bubbleEl = null;
        function pump() {
          return reader.read().then(function (res) {
            if (res.done) { if (bubbleEl) bubbleEl.classList.remove("is-streaming"); setBusy(false); return; }
            buf += dec.decode(res.value, { stream: true });
            var frames = buf.split("\n\n"); buf = frames.pop();
            frames.forEach(function (fr) {
              var ev = "message", data = "";
              fr.split("\n").forEach(function (ln) {
                if (ln.indexOf("event:") === 0) ev = ln.slice(6).trim();
                else if (ln.indexOf("data:") === 0) data += ln.slice(5).trim();
              });
              var d = {}; try { d = JSON.parse(data || "{}"); } catch (e) {}
              if (ev !== "meta" && thinkEl) { thinkEl.remove(); thinkEl = null; }
              if (ev === "meta") { state.convId = d.conversation_id; badge(d); }
              else if (ev === "tool") {
                if (d.name === "render_image") { imageResult(d); previewImage(d); }
                else if (d.name === "render_video") { videoResult(d); previewVideo(d); }
                else if (d.name === "ocr_document") { ocrResult(d); }
                else if (d.name === "write_code") { codeResult(d); }
                else if (PLUG_RENDERERS[d.name]) { PLUG_RENDERERS[d.name](d.plug || {}); }
                else { leadsCards(d.leads || []); previewLeads(d.leads || []); }
              }
              else if (ev === "chunk") {
                if (!ai) { ai = bubble("ai", ""); bubbleEl = ai.querySelector(".nc-bubble"); bubbleEl.classList.add("is-streaming"); }
                bubbleEl.textContent += (d.text || "");
                scrollDown();
              }
              else if (ev === "error") { bubble("ai", "⚠ " + (d.message || d.error || "unavailable")); }
              else if (ev === "done") { if (bubbleEl) bubbleEl.classList.remove("is-streaming"); if (d.tokens_available != null) setMeter(d.tokens_available); setBusy(false); }
            });
            return pump();
          });
        }
        return pump();
      })
      .catch(function () { if (thinkEl) { thinkEl.remove(); thinkEl = null; } bubble("ai", "Network error. Nothing was charged."); setBusy(false); });
  }

  document.addEventListener("DOMContentLoaded", function () {
    var t = "";
    try { t = localStorage.getItem("nibvok_token") || ""; } catch (e) {}
    if (!t) {
      // Guest: stay on the chat, do not bounce to login. The gate is on SEND.
      state.guest = true;
    }

    EMPTY_HTML = (col() || {}).innerHTML || "";   // keep the page's landing-style empty state
    wireDrawer();
    wireResize();
    wireRightResize();
    wireChips();
    // workspace name from the real session (never a placeholder that lies)
    fetch(API + "/api/auth/me", { headers: authHeaders() }).then(function (r) { return r.ok ? r.json() : null; })
      .then(function (u) {
        if (!u) return;
        var nm = el("wsName");
        var name = [u.first_name, u.last_name].filter(Boolean).join(" ") || u.name || u.email || "Your workspace";
        if (nm) nm.textContent = name;
        var av = el("wsAvatar");
        if (av) av.textContent = String(name).trim().charAt(0).toUpperCase() || "◈";
        if (u.token_balance != null) setMeter(u.token_balance);
      }).catch(function () {});
    if (el("sendBtn")) el("sendBtn").addEventListener("click", send);
    if (el("attachBtn")) el("attachBtn").addEventListener("click", function () {
      var fi = el("fileInput"); if (fi) fi.click();
    });
    if (el("fileInput")) el("fileInput").addEventListener("change", function (e) {
      uploadFiles(e.target.files);
    });
    if (el("newBtn")) el("newBtn").addEventListener("click", newThread);
    wirePlugMenu();
    if (el("msgInput")) el("msgInput").addEventListener("keydown", function (e) {
      if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); }
    });
    var out = el("logoutBtn");
    if (out) out.addEventListener("click", function (e) {
      e.preventDefault();
      try { localStorage.removeItem("nibvok_token"); } catch (err) {}
      goToLogin();
    });

    // Account popover (owner 2026-10-12): the owner name is a real <button>, so Enter/
    // Space open it natively; Escape and an outside-click close it. Nothing here is a lie.
    var nameBtn = el("wsNameBtn"), menu = el("wsMenu");
    function closeMenu() { if (menu) { menu.hidden = true; if (nameBtn) nameBtn.setAttribute("aria-expanded", "false"); } }
    if (nameBtn && menu) {
      nameBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        var opening = menu.hidden;
        menu.hidden = !opening;
        nameBtn.setAttribute("aria-expanded", opening ? "true" : "false");
      });
      document.addEventListener("click", function (e) {
        if (!menu.hidden && !menu.contains(e.target) && e.target !== nameBtn) closeMenu();
      });
      document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeMenu(); });
    }
    loadThreads();
  });
})();
