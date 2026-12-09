/* nibvok-office-rail.js — NIBVOK Chat's OFFICE rail: calendar (owner 2026-10-12).
 *
 * Owner: "on right side bar place a calendar … I want to change the chat experience into
 * an office one." This fills a compact AGENDA in the chat's right rail, BELOW Previews,
 * from the app's OWN office layer (`GET /api/office/calendar`).
 *
 * HONESTY (R-1/R-18): it renders ONLY what the server returned — real events, or the
 * server's own honest empty/readiness message ("No calendar is connected yet …"). It never
 * invents an event. Until a calendar is connected the panel says exactly that.
 *
 * Self-contained: it injects its own styles and needs only ONE container element
 * (`id="officeRailBody"`). Mount it from nibvok-chat.html by placing, INSIDE the existing
 * `.nc-preview` aside and BELOW `#previewBody`:
 *
 *   <div class="nc-office" id="officeRail">
 *     <div class="nc-pv-head nc-office-head">Calendar</div>
 *     <div class="nc-office-body" id="officeRailBody"></div>
 *   </div>
 *
 * and adding `<script src="../js/nibvok-office-rail.js"></script>` before `</body>`.
 * Auth: Bearer token from localStorage — the same convention as nibvok-chat.js.
 */
(function () {
  "use strict";

  var API = "";
  var WINDOW_DAYS = 14;

  function el(id) { return document.getElementById(id); }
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

  function injectStyles() {
    if (el("ncOfficeStyle")) return;
    var s = document.createElement("style");
    s.id = "ncOfficeStyle";
    s.textContent = [
      ".nc-office{border-top:2px solid var(--line);display:flex;flex-direction:column;min-height:0}",
      ".nc-office-head{flex:0 0 auto}",
      ".nc-office-body{padding:8px 10px 12px;overflow:auto;min-height:0}",
      ".nc-office-empty{color:var(--muted,#6b7280);font-size:12px;line-height:1.5;margin:2px 0}",
      ".nc-office-day{margin:8px 0 2px;font-size:11px;font-weight:700;letter-spacing:.03em;text-transform:uppercase;color:var(--muted,#6b7280)}",
      ".nc-office-ev{display:flex;gap:8px;padding:5px 0;border-top:1px dashed var(--line,rgba(0,0,0,.08))}",
      ".nc-office-ev:first-of-type{border-top:0}",
      ".nc-office-time{flex:0 0 44px;font-size:11px;color:var(--muted,#6b7280);padding-top:1px}",
      ".nc-office-title{font-size:12.5px;color:var(--ink,inherit);line-height:1.35;word-break:break-word}",
      ".nc-office-loc{font-size:11px;color:var(--muted,#6b7280)}",
      ".nc-office-note{margin-top:8px;font-size:11px;color:var(--muted,#6b7280)}"
    ].join("");
    (document.head || document.documentElement).appendChild(s);
  }

  function dayLabel(iso) {
    var d = String(iso || "").slice(0, 10);
    if (!d) return "Unscheduled";
    return d;
  }
  function timeLabel(iso) {
    var m = String(iso || "").match(/T(\d{2}:\d{2})/);
    return m ? m[1] : "";
  }

  function render(body, d) {
    if (!body) return;
    var events = (d && d.events) || [];
    var readiness = (d && d.readiness) || {};
    if (!d || d.ok === false); // fall through to the honest message below
    if (events.length === 0) {
      body.innerHTML = '<p class="nc-office-empty">' +
        esc(readiness.message || "No events in this window.") + "</p>";
      return;
    }
    // Group by day (server time strings are ISO; we show the date prefix as-is).
    var byDay = {};
    events.forEach(function (e) {
      var k = dayLabel(e.start);
      (byDay[k] = byDay[k] || []).push(e);
    });
    var days = Object.keys(byDay).sort();
    var html = days.map(function (k) {
      var rows = byDay[k].sort(function (a, b) { return String(a.start) < String(b.start) ? -1 : 1; });
      return '<div class="nc-office-day">' + esc(k) + "</div>" + rows.map(function (e) {
        var t = timeLabel(e.start);
        return '<div class="nc-office-ev"><div class="nc-office-time">' + esc(t || "all day") +
          '</div><div><div class="nc-office-title">' + esc(e.title || "(untitled)") + "</div>" +
          (e.location ? '<div class="nc-office-loc">' + esc(e.location) + "</div>" : "") +
          "</div></div>";
      }).join("");
    }).join("");
    body.innerHTML = html;
  }

  function refresh() {
    var body = el("officeRailBody");
    if (!body) return;
    body.innerHTML = '<p class="nc-office-empty">Loading calendar…</p>';
    fetch(API + "/api/office/calendar?days=" + WINDOW_DAYS, { headers: authHeaders(), credentials: "same-origin" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        if (!d) { body.innerHTML = '<p class="nc-office-empty">Calendar is unavailable right now.</p>'; return; }
        render(body, d);
      })
      .catch(function () {
        body.innerHTML = '<p class="nc-office-empty">Calendar is unavailable right now.</p>';
      });
  }

  function mount() {
    if (!el("officeRailBody")) return false;
    injectStyles();
    refresh();
    return true;
  }

  window.NibvokOfficeRail = { mount: mount, refresh: refresh };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mount);
  } else {
    mount();
  }
})();
