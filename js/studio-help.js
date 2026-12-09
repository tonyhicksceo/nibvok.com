/* Studio Help — the "?" above the header opens a place to ASK QUESTIONS ABOUT THE STUDIO.
   Owner 2026-10-05: "THE QUESTION MARK ABOVE THE HEADER. CAN I ASK QUESTIONS ABOUT THE STUDIO?"
   Then: make it answer SPECIFIC OPERATIONAL questions ("how do I publish?", "why is my export
   failing?") FROM REAL APP DATA, not generic advice.

   Three answer paths, all real:
     (1) INSTANT OP STATUS — pulls the caller's real app state (tokens, recent jobs + errors,
         connected publish platforms, YouTube link) and answers common questions from it.
     (2) ASK ANYTHING — posts to the app's live assistant (/api/ai/chat), grounded with the
         control list AND the caller's op status, so it answers about THIS studio/account.
     (3) CONTROL REFERENCE — searchable list of all Studio controls (reuses StudioInfoOverlay). */
(function () {
  "use strict";

  var API = window.NIBVOK_API_BASE || window.location.origin;

  function desc() { return (window.StudioInfoOverlay && window.StudioInfoOverlay.desc) || {}; }
  function label() {
    var m = {}, D = desc();
    try {
      var els = document.querySelectorAll("[id]");
      for (var i = 0; i < els.length; i++) {
        var el = els[i]; if (!D[el.id]) continue;
        var t = (el.textContent || "").replace(/\s+/g, " ").trim();
        var a = (el.getAttribute && (el.getAttribute("aria-label") || el.getAttribute("placeholder"))) || "";
        m[el.id] = (t || a || el.id).slice(0, 40);
      }
    } catch (e) {}
    return m;
  }
  function tok() { try { return localStorage.getItem("nibvok_token") || ""; } catch (e) { return ""; } }
  function authH() { var h = { "Content-Type": "application/json" }; var t = tok(); if (t) h.Authorization = "Bearer " + t; return h; }
  function get(path) {
    return fetch(API + path, { headers: authH() }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
  }

  // ---- real operational state for THIS caller -------------------------------
  var OPS = { ready: false, user: null, tokens: null, jobs: [], platforms: null, youtube: null };

  function loadOps() {
    return get("/api/auth/me").then(function (me) {
      OPS.user = me && (me.user || me);
      var email = OPS.user && (OPS.user.email || "");
      return Promise.all([
        email ? get("/api/payments/balance/" + encodeURIComponent(email)) : Promise.resolve(null),
        get("/api/ai/jobs?limit=10"),
        get("/api/upload/platforms"),
        get("/api/social/youtube/status")
      ]);
    }).then(function (r) {
      if (r[0]) OPS.tokens = r[0].tokens;
      if (r[1]) OPS.jobs = r[1].jobs || [];
      if (r[2]) OPS.platforms = r[2].connected || r[2].platforms || r[2];
      if (r[3]) OPS.youtube = r[3];
      OPS.ready = true;
      return OPS;
    }).catch(function () { OPS.ready = true; return OPS; });
  }

  function recentFailures() {
    return (OPS.jobs || []).filter(function (j) {
      var s = String(j.status || j.state || "").toLowerCase();
      return j.error || s === "failed" || s === "error" || s === "denied";
    }).slice(0, 3);
  }
  function connectedPlatforms() {
    var p = OPS.platforms || {}, out = [];
    Object.keys(p).forEach(function (k) { if (p[k]) out.push(k); });
    return out;
  }

  // Deterministic answers keyed off real state — used before falling back to the LLM.
  function localAnswer(q) {
    var s = q.toLowerCase();
    if (/token|balance|credit/.test(s)) {
      return OPS.tokens == null ? "I couldn't read your token balance right now."
        : "You have " + OPS.tokens + " tokens. Top up with \u201cBuy more tokens now\u201d in the generator row.";
    }
    if (/publish|post|upload to|tiktok|instagram|youtube/.test(s)) {
      var c = connectedPlatforms();
      return "To publish: click \u201cPublish\u201d in row 1 (right of \u201cBuy more tokens now\u201d). "
        + (c.length ? "Connected now: " + c.join(", ") + "." : "No platforms are connected yet — connect one first (the connect control is in the publish area).");
    }
    if (/export|render fail|failing|error|stuck|why.*(fail|broke)/.test(s)) {
      var f = recentFailures();
      if (!f.length) return "No recent failed jobs on your account. If an export is stuck, re-run it from the timeline; if it fails again, the error will appear in your activity feed.";
      return "Recent failures on your account:\n" + f.map(function (j) {
        return "\u2022 " + (j.type || j.model || "job") + " (" + (j.status || "?") + "): " + (j.error || "no detail");
      }).join("\n");
    }
    if (/help|how do i|where is|what does/.test(s)) return "";  // let the reference/LLM handle it
    return "";
  }

  function opsContext() {
    var parts = [];
    if (OPS.user && OPS.user.email) parts.push("User: " + (OPS.user.first_name || OPS.user.name || OPS.user.email));
    if (OPS.tokens != null) parts.push("Token balance: " + OPS.tokens);
    var c = connectedPlatforms();
    parts.push("Connected publish platforms: " + (c.length ? c.join(", ") : "none"));
    var f = recentFailures();
    parts.push("Recent failed jobs: " + (f.length ? f.map(function (j) { return (j.type || j.model || "job") + ":" + (j.error || "?"); }).join(" | ") : "none"));
    parts.push("Studio controls: " + Object.keys(desc()).join(", "));
    return "You are the NIBVOK Studio assistant. Answer ONLY about this studio using this live account context. Be concise (2-4 sentences).\n" + parts.join("\n");
  }

  var CSS =
    ".sh-back{position:fixed;inset:0;background:rgba(6,10,18,.55);z-index:99998;display:none}" +
    ".sh-back.on{display:block}" +
    ".sh-panel{position:fixed;z-index:99999;top:6vh;left:50%;transform:translateX(-50%);width:min(680px,92vw);" +
    "max-height:86vh;background:#101722;color:#e8ecf1;border:1px solid rgba(255,255,255,.12);border-radius:16px;" +
    "box-shadow:0 24px 60px rgba(0,0,0,.55);font:14px/1.5 Inter,system-ui,Arial;display:none;flex-direction:column;overflow:hidden}" +
    ".sh-panel.on{display:flex}" +
    ".sh-hd{display:flex;align-items:center;gap:10px;padding:16px 18px;border-bottom:1px solid rgba(255,255,255,.10)}" +
    ".sh-hd h3{margin:0;font-size:16px}.sh-hd .x{margin-left:auto;background:none;border:0;color:#93a0b4;font-size:20px;cursor:pointer;" +
    "line-height:1;padding:4px 8px;border-radius:8px}.sh-hd .x:hover{background:rgba(255,255,255,.08);color:#fff}" +
    ".sh-body{padding:14px 18px;overflow:auto}" +
    ".sh-q{width:100%;box-sizing:border-box;padding:11px 13px;border-radius:10px;border:1px solid rgba(255,255,255,.16);" +
    "background:#0b1119;color:#e8ecf1;font:inherit}" +
    ".sh-q-desc{resize:vertical;min-height:64px;line-height:1.45}" +
    ".sh-lbl{display:block;margin:2px 0 6px;color:#93a0b4;font-size:12px;text-transform:uppercase;letter-spacing:.05em}" +
    ".sh-ask{margin:8px 0 4px;background:#3034F4;color:#fff;border:0;border-radius:10px;padding:10px 16px;font:600 14px Inter,system-ui;cursor:pointer}" +
    ".sh-ask:hover{background:#2629d6}.sh-ask[disabled]{opacity:.6;cursor:default}" +
    ".sh-ans{margin:10px 0 4px;padding:11px 13px;border-radius:10px;background:#0b1119;border:1px solid rgba(255,255,255,.10);white-space:pre-wrap}" +
    ".sh-ans.mut{color:#93a0b4}" +
    ".sh-sect{margin:16px 0 6px;color:#93a0b4;font-size:12px;text-transform:uppercase;letter-spacing:.05em}" +
    ".sh-row{padding:9px 0;border-bottom:1px solid rgba(255,255,255,.07)}.sh-row b{color:#dfe6f0}" +
    ".sh-row span{color:#9fb4ff;font-size:12px;margin-left:6px}" +
    ".sh-row p{margin:3px 0 0;color:#aeb9c9;font-size:13px}" +
    ".sh-none{color:#93a0b4;padding:8px 0}" +
    ".sh-ops{display:flex;gap:14px;flex-wrap:wrap;margin:0 0 8px;font-size:12px;color:#93a0b4}" +
    ".sh-ops b{color:#dfe6f0}";

  var back, panel, built = false;

  function build() {
    if (built) return;
    built = true;
    var st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);

    back = document.createElement("div"); back.className = "sh-back";
    panel = document.createElement("div"); panel.className = "sh-panel";
    panel.setAttribute("role", "dialog"); panel.setAttribute("aria-label", "Studio help");
    panel.innerHTML =
      '<div class="sh-hd"><h3>Ask about the Studio</h3>' +
      '<button class="x" type="button" id="shClose" aria-label="Close">\u00d7</button></div>' +
      '<div class="sh-body">' +
      '<div class="sh-ops" id="shOps">Loading your studio state\u2026</div>' +
      '<label class="sh-lbl" for="shQ">What do you need help with?</label>' +
      '<textarea class="sh-q sh-q-desc" id="shQ" rows="3" placeholder="Describe what help you need\u2026 e.g. my export keeps failing when I publish to TikTok"></textarea>' +
      '<button class="sh-ask" id="shAsk" type="button">Ask the assistant</button>' +
      '<div class="sh-ans mut" id="shAns">Ask anything about the Studio \u2014 I answer from your live account data + the control list.</div>' +
      '<div class="sh-sect">Control reference (instant)</div>' +
      '<input class="sh-q" id="shFilter" type="text" placeholder="Filter controls\u2026">' +
      '<div id="shList"></div>' +
      '</div>';
    document.body.appendChild(back); document.body.appendChild(panel);

    function close() { back.classList.remove("on"); panel.classList.remove("on"); }
    back.addEventListener("click", close);
    document.getElementById("shClose").addEventListener("click", close);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });

    var list = document.getElementById("shList");
    function render() {
      var q = (document.getElementById("shFilter").value || "").toLowerCase();
      var L = label(), D = desc(), rows = [];
      Object.keys(D).forEach(function (id) {
        var lab = L[id] || id;
        if (q && (id + " " + lab + " " + D[id]).toLowerCase().indexOf(q) < 0) return;
        rows.push('<div class="sh-row"><b>' + lab + '</b><span>' + id + '</span><p>' + D[id] + "</p></div>");
      });
      list.innerHTML = rows.length ? rows.join("") : '<div class="sh-none">No control matches that.</div>';
    }
    document.getElementById("shFilter").addEventListener("input", render);
    render();

    function paintOps() {
      var el = document.getElementById("shOps");
      var c = connectedPlatforms();
      el.innerHTML = "<span>Tokens: <b>" + (OPS.tokens == null ? "\u2014" : OPS.tokens) + "</b></span>" +
        "<span>Platforms: <b>" + (c.length ? c.join(", ") : "none") + "</b></span>" +
        "<span>Recent failures: <b>" + recentFailures().length + "</b></span>";
    }

    var q = document.getElementById("shQ"), ans = document.getElementById("shAns"), ask = document.getElementById("shAsk");
    function submit() {
      var text = (q.value || "").trim(); if (!text) return;
      var local = localAnswer(text);
      if (local) { ans.classList.remove("mut"); ans.textContent = local; return; }
      ans.classList.remove("mut"); ans.textContent = "Thinking\u2026"; ask.disabled = true;
      fetch(API + "/api/ai/chat", { method: "POST", headers: authH(),
        body: JSON.stringify({ messages: [{ role: "user", content: opsContext() + "\n\nQuestion: " + text }] })
      }).then(function (r) { return r.json(); }).then(function (d) {
        if (d && d.available === false) { ans.classList.add("mut"); ans.textContent = d.error || "The assistant is unavailable right now."; }
        else { ans.textContent = (d && (d.reply || (d.message && d.message.content) || d.content)) || "No answer returned."; }
      }).catch(function () { ans.classList.add("mut"); ans.textContent = "Could not reach the assistant."; })
        .then(function () { ask.disabled = false; });
    }
    ask.addEventListener("click", submit);
    // The description box is a textarea, so plain Enter inserts a newline; Ctrl/Cmd+Enter
    // (or the Ask button) submits, which is the convention for a multi-line field.
    q.addEventListener("keydown", function (e) { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); submit(); } });

    panel.__open = function () {
      back.classList.add("on"); panel.classList.add("on");
      setTimeout(function () { q.focus(); }, 30);
      if (!OPS.ready) loadOps().then(paintOps); else paintOps();
    };
  }

  window.StudioHelp = { open: function () { build(); panel.__open(); } };
})();
