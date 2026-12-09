(function () {
  "use strict";

  /* sticky nav */
  var nav = document.getElementById("nav");
  function onScroll() { if (nav) nav.classList.toggle("is-stuck", window.scrollY > 8); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- AI Products mega-menu ---------- */
  var megaBtn = document.getElementById("megaBtn");
  var mega = document.getElementById("megaMenu");

  function closeMega() {
    if (!mega || !megaBtn) return;
    mega.hidden = true;
    megaBtn.setAttribute("aria-expanded", "false");
  }

  if (megaBtn && mega) {
    megaBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      var open = megaBtn.getAttribute("aria-expanded") === "true";
      if (open) { closeMega(); return; }
      mega.hidden = false;
      megaBtn.setAttribute("aria-expanded", "true");
    });

    // click outside closes
    document.addEventListener("click", function (e) {
      if (!mega.hidden && !mega.contains(e.target) && e.target !== megaBtn) closeMega();
    });

    // Escape closes and returns focus
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !mega.hidden) {
        closeMega();
        megaBtn.focus();
      }
    });

    // keyboard: arrow into the menu
    megaBtn.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        mega.hidden = false;
        megaBtn.setAttribute("aria-expanded", "true");
        var first = mega.querySelector("a");
        if (first) first.focus();
      }
    });
  }

  /* ---------- mobile drawer ---------- */
  var toggle = document.getElementById("navToggle");
  var drawer = document.getElementById("navDrawer");

  function closeDrawer() {
    if (!drawer || !toggle) return;
    drawer.hidden = true;
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open menu");
  }

  if (toggle && drawer) {
    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") === "true";
      if (open) { closeDrawer(); return; }
      drawer.hidden = false;
      toggle.setAttribute("aria-expanded", "true");
      toggle.setAttribute("aria-label", "Close menu");
    });

    drawer.addEventListener("click", function (e) {
      if (e.target.closest("a")) closeDrawer();
    });

    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeDrawer(); });
    window.addEventListener("resize", function () { if (window.innerWidth >= 920) closeDrawer(); });
  }

  /* ---------- mobile accordion groups ---------- */
  document.querySelectorAll(".mob-group-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var body = btn.nextElementSibling;
      if (!body) return;
      var open = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", String(!open));
      body.hidden = open;
    });
  });

  /* ---------- billing toggle ---------- */
  var mBtn = document.getElementById("billMonthly");
  var aBtn = document.getElementById("billAnnual");

  function setBilling(period) {
    var annual = period === "annual";
    if (mBtn) { mBtn.classList.toggle("is-on", !annual); mBtn.setAttribute("aria-pressed", String(!annual)); }
    if (aBtn) { aBtn.classList.toggle("is-on", annual); aBtn.setAttribute("aria-pressed", String(annual)); }

    document.querySelectorAll("[data-m]").forEach(function (el) {
      var raw = annual ? el.dataset.a : el.dataset.m;
      var n = Number(raw);
      el.textContent = Number.isFinite(n) ? n.toLocaleString("en-US") : raw;
    });
    document.querySelectorAll("[data-per-m]").forEach(function (el) {
      el.textContent = annual ? el.dataset.perA : el.dataset.perM;
    });
    document.querySelectorAll("[data-note-m]").forEach(function (el) {
      el.textContent = annual ? el.dataset.noteA : el.dataset.noteM;
    });
  }
  if (mBtn) mBtn.addEventListener("click", function () { setBilling("monthly"); });
  if (aBtn) aBtn.addEventListener("click", function () { setBilling("annual"); });

  /* ---------- forms ---------- */
  document.querySelectorAll("form[data-validate]").forEach(function (form) {
    var status = form.querySelector(".form-status");
    var submit = form.querySelector('button[type="submit"]');

    function setStatus(msg, kind) {
      if (!status) return;
      status.textContent = msg;
      status.className = "form-status" + (kind ? " " + kind : "");
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var ok = true;

      form.querySelectorAll("input[required], textarea[required]").forEach(function (input) {
        var v = input.value.trim();
        var valid = v.length > 0;
        if (input.type === "email") valid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
        input.setAttribute("aria-invalid", String(!valid));
        if (!valid) ok = false;
      });

      if (!ok) { setStatus("Please check the highlighted fields.", "err"); return; }

      if (submit) { submit.disabled = true; submit.textContent = "Sending…"; }
      setStatus("Sending…", "");

      // Demo only — wire to your endpoint here.
      window.setTimeout(function () {
        setStatus("Thanks — we'll be in touch within one working day.", "ok");
        if (submit) { submit.textContent = "Sent"; }
        form.reset();
      }, 650);
    });
  });
})();
