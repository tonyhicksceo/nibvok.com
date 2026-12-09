/* legal-forms.js — Business Suite · Legal Forms (NIBVOK)
 * Blank forms: free to view/download. AI fill: 3 free (lifetime), then tokens.
 * Contract: GET /api/legal-forms · GET /api/legal-forms/status · POST /api/legal-forms/fill
 *
 * Click-to-fill MODAL (owner 2026-10-10 23:51Z; spec empire/legal/SPEC-legal-forms-fill-modal-lex.md, F1-SAFE):
 *   click a card → modal of the form's OWN labelled fields → Generate draft → Copy/Download → Done.
 *   M1 fields mirror forms.json exactly · M2 no recommendation/triage (never pick the form, never
 *   answer "which option") · M3 choice fields render the form's OWN options, NO default, not
 *   pre-answered + the neutral "we don't advise which" line · M4 F4 disclaimer INSIDE the modal ·
 *   M5 IRS output = a DRAFT to copy, never "filed/submitted" · M6 free-text stays available ·
 *   M7 never "court-approved/guaranteed".
 *
 * Honesty (R-1/R-18): never invent meter numbers or fills; show the real reason (sign-in required,
 * not-connected, hard-stop, insufficient tokens) and never render a fill that did not actually
 * return. Search/category chips only show/hide REAL cards — they never fabricate library entries.
 *
 * One source per behavior: THIS module owns search + category filtering (state.q/state.cat ·
 * catMatch · qMatch · paintGrid) AND the click-to-fill modal. The page supplies markup/controls only.
 */
(function () {
  "use strict";

  var $ = function (id) { return document.getElementById(id); };
  var api = function (path, opts) {
    return fetch(path, Object.assign({ credentials: "same-origin", headers: { "Content-Type": "application/json" } }, opts || {}));
  };

  var state = { forms: [], ack: false, signedIn: false, meter: null, q: "", cat: "all", disclaimer: "", wmAccount: "" };

  // M3: the neutral line for every choice field — offering options is not advising.
  var M3_NOTE = "If you're unsure which to pick, check the form's instructions or ask a tax/legal professional — we don't advise which.";

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  // ---- filter (show/hide REAL cards only) --------------------------------
  var CAT_HINTS = {
    tax: ["tax", "finance", "irs", "w-9", "w-4", "1099", "ss-4", "payroll"],
    contracts: ["contract", "agreement", "nda", "lease", "employment", "letter", "invoice", "service"],
    business: ["business", "formation", "llc", "corp", "company"]
  };

  function catMatch(f, cat) {
    if (cat === "all") { return true; }
    var hay = ((f.category || "") + " " + (f.name || "") + " " + (f.class || "")).toLowerCase();
    var hints = CAT_HINTS[cat] || [cat];
    return hints.some(function (h) { return hay.indexOf(h) !== -1; });
  }

  function qMatch(f, q) {
    if (!q) { return true; }
    var hay = ((f.name || "") + " " + (f.category || "") + " " + (f.source || "")).toLowerCase();
    return hay.indexOf(q) !== -1;
  }

  function paintGrid() {
    var grid = $("formsGrid");
    if (!grid) { return; }
    grid.innerHTML = "";
    var q = state.q.trim().toLowerCase();
    var list = state.forms.filter(function (f) { return catMatch(f, state.cat) && qMatch(f, q); });

    var empty = $("lfEmpty");
    if (empty) { empty.classList.toggle("hidden", list.length !== 0); }

    if (!list.length) { return; }

    list.forEach(function (f) {
      var card = document.createElement("div");
      card.className = "rounded-2xl border border-[#E5E7EB] bg-white p-4 shadow-[0_4px_20px_rgba(0,0,0,0.06)] dark:border-[#2a2a40] dark:bg-[#1a1a2e]";
      var isGov = /gov|public|irs|sba|17 u\.?s\.?c/i.test((f.source || "") + " " + (f.license || ""));
      var badge = isGov
        ? '<span class="shrink-0 rounded-full bg-[#E8F5E9] px-2 py-0.5 text-[10px] font-bold text-[#2E7D32]">US Gov · public domain</span>'
        : '<span class="shrink-0 rounded-full bg-[#F0EFFF] px-2 py-0.5 text-[10px] font-bold text-[#6C63FF]">NIBVOK template</span>';
      var blank = f.blank_available
        ? '<span class="text-[#2E7D32]"><i class="fas fa-circle-check mr-1"></i>Blank available</span>'
        : (f.blank_source_url
            ? '<a class="text-[#6C63FF] underline" href="' + esc(f.blank_source_url) + '" target="_blank" rel="noopener">Official blank ↗</a>'
            : '<span class="text-[#6B7280]">Blank not held locally</span>');
      var fillLine = f.fill_available
        ? '<p class="mt-2 text-[11px] font-semibold text-[#6C63FF]">AI fill: ' + (f.class === "complex" ? "3 tokens" : "1 token") + '</p>'
        : '<p class="mt-2 text-[11px] text-[#6B7280]">AI fill: not yet available</p>';
      var fillBtn = f.fill_available
        ? '<button type="button" class="lf-card-fill mt-3 w-full rounded-[10px] bg-[#6C63FF] px-3 py-2 text-xs font-semibold text-white hover:bg-[#2327C9]">Fill it in</button>'
        : '';
      card.innerHTML =
        '<div class="mb-1 flex items-start justify-between gap-2">' +
          '<h3 class="text-sm font-extrabold">' + esc(f.name) + '</h3>' + badge +
        '</div>' +
        '<p class="mb-2 text-xs text-[#6B7280]">' + esc(f.category || "") + '</p>' +
        '<p class="text-xs text-[#6B7280]">' + blank + '</p>' +
        '<p class="mt-1 text-[11px] text-[#9aa4b2]">Source: ' + esc(f.source || "—") + ' · ' + esc(f.license || "—") + ' · v' + esc(f.version || "—") + '</p>' +
        fillLine + fillBtn;
      var btn = card.querySelector(".lf-card-fill");
      if (btn) { btn.addEventListener("click", function () { openModal(f.id); }); }
      grid.appendChild(card);
    });
  }

  function renderForms(data) {
    state.forms = (data && data.forms) || [];
    if (data && data.disclaimer) { state.disclaimer = data.disclaimer; }

    var sel = $("formSelect");
    if (sel) {
      sel.innerHTML = "";
      state.forms.forEach(function (f) {
        var opt = document.createElement("option");
        opt.value = f.id;
        opt.textContent = f.name + (f.fill_available ? "" : " — fill not available");
        opt.disabled = !f.fill_available;
        sel.appendChild(opt);
      });
      var firstFillable = state.forms.filter(function (f) { return f.fill_available; })[0];
      if (firstFillable) { sel.value = firstFillable.id; }
    }

    if (data && data.excluded_domains && data.excluded_domains.length) {
      var note = $("excludedNote");
      if (note) {
        var names = data.excluded_domains.map(function (d) { return (d && d.key) ? d.key : d; });
        note.textContent = "Not offered here, free or paid: " + names.join(", ") + " — for these, please use a licensed attorney or legal aid.";
        note.classList.remove("hidden");
      }
    }

    paintGrid();
    updateFillEnabled();
  }

  function loadForms() {
    return api("/api/legal-forms").then(function (r) {
      if (r.status === 404 || r.status === 405) { return { forms: [] }; }
      return r.json();
    }).then(renderForms)
      .catch(function () {
        var grid = $("formsGrid");
        if (grid) { grid.innerHTML = '<p class="text-sm text-[#B00020]">Could not load the library. Please try again.</p>'; }
      });
  }

  // ---- meter -------------------------------------------------------------
  function loadStatus() {
    return api("/api/legal-forms/status").then(function (r) {
      if (r.status === 401) {
        state.signedIn = false;
        var mt = $("meterText");
        if (mt) { mt.textContent = "Sign in to see your balance and use the AI fill. Blank forms stay free."; }
        return null;
      }
      if (!r.ok) { return null; }
      return r.json().then(function (d) {
        state.signedIn = true;
        state.meter = d;
        if (d.disclaimer) { state.disclaimer = d.disclaimer; }
        if (d.watermark_account) { state.wmAccount = d.watermark_account; }
        var msg = d.free_fills_remaining > 0
          ? d.free_fills_remaining + ' free AI fill' + (d.free_fills_remaining === 1 ? "" : "s") + ' left, then tokens.'
          : 'Free fills used — now ' + ((d.tokens_by_class && d.tokens_by_class.standard) || 1) + ' token/fill (complex ' + ((d.tokens_by_class && d.tokens_by_class.complex) || 3) + '). Balance: ' + d.tokens_available + '.';
        var mt = $("meterText");
        if (mt) { mt.textContent = msg; }
        updateFillEnabled();
        return d;
      });
    }).catch(function () { return null; });
  }

  // ---- watermark (deterrence ONLY — traceable per-account) --------------
  // We make NO screenshot/copy claim: this is traceability (a leaked copy is
  // attributable) + cosmetic deterrence. Honest limit, per READ-...watermark-drm-lex.md.
  function wmText() {
    var who = state.wmAccount || "signed-in account";
    return "NIBVOK · " + who + " · " + new Date().toISOString().replace("T", " ").slice(0, 19) + " UTC";
  }

  function watermarkPreview() {
    var ov = $("lfPreviewWm");
    if (!ov) { return; }
    ov.textContent = wmText();
    ov.classList.remove("hidden");
  }

  function clearPreviewWatermark() {
    var ov = $("lfPreviewWm");
    if (ov) { ov.textContent = ""; ov.classList.add("hidden"); }
  }

  function formById(id) {
    return state.forms.filter(function (f) { return f.id === id; })[0] || null;
  }

  // ---- panel fill gate (unchanged fallback flow) -------------------------
  function updateFillEnabled() {
    var btn = $("fillBtn");
    var sel = $("formSelect");
    if (!btn || !sel) { return; }
    btn.disabled = !(state.ack && sel.value);
  }

  function currentForm() {
    var sel = $("formSelect");
    var id = sel && sel.value;
    return formById(id);
  }

  function doFill(confirmed) {
    var form = currentForm();
    if (!form) { return; }
    var answersEl = $("answers");
    var answers = (answersEl && answersEl.value || "").trim();
    var msg = $("fillMsg");
    if (!answers) { if (msg) { msg.textContent = "Add your answers first."; } return; }

    if (msg) { msg.textContent = "Working…"; }
    api("/api/legal-forms/fill", {
      method: "POST",
      body: JSON.stringify({ form_id: form.id, answers: answers, confirmed: !!confirmed })
    }).then(readFillResult).then(function (res) {
      var d = res.body || {};
      if (res.status === 401) { if (msg) { msg.textContent = "Please sign in to fill a form."; } return; }
      if (res.status === 402 && !d.charged) {
        var pl = $("priceLine");
        if (pl) { pl.textContent = "This fill costs " + (d.tokens_needed || 1) + " token(s). " + (d.price_line || ""); pl.classList.remove("hidden"); }
        if (msg) { msg.textContent = "Tap “Fill it in” again to confirm the charge."; }
        var btn = $("fillBtn");
        if (btn) { btn.onclick = function () { doFill(true); }; }
        return;
      }
      if (res.status === 403) { if (msg) { msg.textContent = d.message || "This kind of form is not offered here."; } return; }
      if (!d.success) { if (msg) { msg.textContent = d.message || d.error || "The fill did not complete."; } return; }
      var pl = $("priceLine"); if (pl) { pl.classList.add("hidden"); }
      var fr = $("fillResult"); if (fr) { fr.classList.remove("hidden"); }
      var ft = $("fillText"); if (ft) { ft.textContent = d.reply || d.document || d.text || ""; }
      if (msg) { msg.textContent = "Done."; }
      loadStatus();
    }).catch(function () { if (msg) { msg.textContent = "Something went wrong. Nothing was filled."; } });
  }

  function readFillResult(r) {
    return r.json().then(function (d) { return { status: r.status, body: d }; }).catch(function () { return { status: r.status, body: {} }; });
  }

  // ---- click-to-fill MODAL (F1-SAFE) -------------------------------------
  var modalForm = null;            // the form currently open in the modal
  var modalConfirmPending = false; // true after a 402 price disclosure; the NEXT click confirms the charge

  function choiceNoteOnce(fields) {
    return fields.some(function (x) { return x && x.type === "select"; })
      ? '<p class="mt-1 text-[11px] text-[#6B7280] dark:text-[#9aa4b2]">' + esc(M3_NOTE) + '</p>'
      : "";
  }

  function renderModalFields(form) {
    var box = $("lfModalFields");
    if (!box) { return; }
    var fields = form.fields || [];
    box.innerHTML = "";
    fields.forEach(function (fd, i) {
      fd = fd || {};
      var label = fd.label || ("Field " + (i + 1));
      var wrap = document.createElement("label");
      wrap.className = "block text-sm font-semibold";
      var fid = "lfm_" + i;
      var head = '<span class="block">' + esc(label) + '</span>';
      var meta = 'data-m1-label="' + esc(label) + '"';
      var input;
      if (fd.type === "select" && (fd.options || []).length) {
        // M3: the form's OWN options, a neutral placeholder, NO default, not pre-answered.
        var opts = '<option value="" selected>— choose —</option>' +
          fd.options.map(function (o) { return '<option value="' + esc(o) + '">' + esc(o) + '</option>'; }).join("");
        input = '<select id="' + fid + '" ' + meta + ' class="mt-1 w-full rounded-[10px] border border-[#E5E7EB] bg-transparent px-3 py-2 text-sm outline-none focus:border-[#6C63FF] dark:border-[#2a2a40] dark:bg-[#12121f]">' + opts + '</select>';
      } else if (fd.type === "textarea") {
        input = '<textarea id="' + fid + '" ' + meta + ' rows="2" class="mt-1 w-full rounded-[10px] border border-[#E5E7EB] bg-transparent px-3 py-2 text-sm outline-none focus:border-[#6C63FF] dark:border-[#2a2a40] dark:bg-[#12121f]"></textarea>';
      } else {
        input = '<input id="' + fid + '" ' + meta + ' type="text" class="mt-1 w-full rounded-[10px] border border-[#E5E7EB] bg-transparent px-3 py-2 text-sm outline-none focus:border-[#6C63FF] dark:border-[#2a2a40] dark:bg-[#12121f]" />';
      }
      wrap.innerHTML = head + input;
      box.appendChild(wrap);
    });
    var note = $("lfModalChoiceNote");
    if (note) { note.innerHTML = choiceNoteOnce(fields); }
  }

  function openModal(formId) {
    var form = formById(formId);
    if (!form) { return; }
    watermarkPreview();
    modalForm = form;
    modalConfirmPending = false;
    if ($("lfModalGen")) { $("lfModalGen").textContent = "Generate draft"; }
    var m = $("lfModal");
    if (!m) { return; }
    $("lfModalTitle").textContent = form.name;
    if ($("lfModalNote")) { $("lfModalNote").textContent = "You pick the form — the tool fills in only what you type."; }
    renderModalFields(form);
    // M4: the F4 disclaimer rides INSIDE the modal (canonical constant from the API).
    if ($("lfModalDisclaimer")) { $("lfModalDisclaimer").textContent = state.disclaimer || ""; }
    // reset toggles/panels
    if ($("lfTypeInstead")) { $("lfTypeInstead").checked = false; }
    if ($("lfModalProse")) { $("lfModalProse").classList.add("hidden"); }
    if ($("lfModalFields")) { $("lfModalFields").classList.remove("hidden"); }
    if ($("lfModalResult")) { $("lfModalResult").classList.add("hidden"); }
    if ($("lfModalPrice")) { $("lfModalPrice").classList.add("hidden"); }
    if ($("lfModalMsg")) { $("lfModalMsg").textContent = ""; }
    m.classList.remove("hidden");
    var first = m.querySelector("#lfm_0");
    if (first) { first.focus(); }
  }

  function closeModal() {
    var m = $("lfModal");
    if (m) { m.classList.add("hidden"); }
    modalForm = null;
  }

  function composeAnswers() {
    if (!modalForm) { return ""; }
    if ($("lfTypeInstead") && $("lfTypeInstead").checked) {
      return ($("lfModalAnswers") && $("lfModalAnswers").value || "").trim();
    }
    var lines = [];
    var box = $("lfModalFields");
    if (!box) { return ""; }
    box.querySelectorAll("[data-m1-label]").forEach(function (el) {
      var v = (el.value || "").trim();
      if (v) { lines.push(el.getAttribute("data-m1-label") + ": " + v); }
    });
    return lines.join("\n");
  }

  function modalFill(confirmed) {
    if (!modalForm) { return; }
    var answers = composeAnswers();
    var msg = $("lfModalMsg");
    if (!answers) { if (msg) { msg.textContent = "Fill in the fields (or use “type it instead”) first."; } return; }
    if (msg) { msg.textContent = "Working…"; }
    var gen = $("lfModalGen");
    if (gen) { gen.disabled = true; }
    api("/api/legal-forms/fill", {
      method: "POST",
      body: JSON.stringify({ form_id: modalForm.id, answers: answers, confirmed: !!confirmed })
    }).then(readFillResult).then(function (res) {
      if (gen) { gen.disabled = false; }
      var d = res.body || {};
      if (res.status === 401) { if (msg) { msg.textContent = "Please sign in to fill a form."; } return; }
      if (res.status === 402 && !d.charged) {
        var pl = $("lfModalPrice");
        if (pl) { pl.textContent = "This fill costs " + (d.tokens_needed || 1) + " token(s). " + (d.price_line || ""); pl.classList.remove("hidden"); }
        if (msg) { msg.textContent = "Tap “Confirm & use tokens” to confirm the charge."; }
        var genBtn = $("lfModalGen");
        if (genBtn) { genBtn.textContent = "Confirm & use tokens"; }
        modalConfirmPending = true;
        return;
      }
      if (res.status === 403) { if (msg) { msg.textContent = d.message || "This kind of form is not offered here."; } return; }
      if (res.status === 503) { if (msg) { msg.textContent = d.message || "The assistant is unavailable right now. Nothing was charged."; } return; }
      if (!d.success) { if (msg) { msg.textContent = d.message || d.error || "The fill did not complete."; } return; }
      var rr = $("lfModalResult"); if (rr) { rr.classList.remove("hidden"); }
      var rt = $("lfModalText"); if (rt) { rt.textContent = d.reply || d.document || d.text || ""; }
      var wml = $("lfModalWm");
      if (wml) { wml.textContent = (d.watermark && d.watermark.text) || wmText(); }
      if ($("lfModalPrice")) { $("lfModalPrice").classList.add("hidden"); }
      if (msg) { msg.textContent = "Done — review, then copy or download."; }
      resetGenerateButton();
      loadStatus();
    }).catch(function () { if (gen) { gen.disabled = false; } if (msg) { msg.textContent = "Something went wrong. Nothing was filled."; } });
  }

  function resetGenerateButton() {
    modalConfirmPending = false;
    var gen = $("lfModalGen");
    if (gen) { gen.textContent = "Generate draft"; }
  }

  function downloadDraft() {
    var t = $("lfModalText");
    var text = t && t.textContent || "";
    if (!text || !modalForm) { return; }
    var wm = ($("lfModalWm") && $("lfModalWm").textContent) || wmText();
    var out = wm + "\n" + "—".repeat(60) + "\n" + text;
    var blob = new Blob([out], { type: "text/plain" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = (modalForm.id || "form") + "-draft.txt";
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }

  // ---- wire --------------------------------------------------------------
  document.addEventListener("DOMContentLoaded", function () {
    var ack = $("ackDisclosure");
    if (ack) { ack.addEventListener("change", function (e) { state.ack = e.target.checked; updateFillEnabled(); }); }

    var sel = $("formSelect");
    if (sel) { sel.addEventListener("change", updateFillEnabled); }

    var btn = $("fillBtn");
    if (btn) { btn.addEventListener("click", function () { doFill(false); }); }

    var copy = $("copyBtn");
    if (copy) { copy.addEventListener("click", function () { var t = $("fillText"); if (t && navigator.clipboard) { navigator.clipboard.writeText(t.textContent || ""); } }); }

    // search + category filtering (single source)
    var search = $("lfSearch");
    if (search) { search.addEventListener("input", function (e) { state.q = e.target.value || ""; paintGrid(); }); }

    var chips = $("lfChips");
    if (chips) {
      chips.addEventListener("click", function (e) {
        var chip = e.target.closest(".lf-chip");
        if (!chip) { return; }
        state.cat = chip.getAttribute("data-cat") || "all";
        Array.prototype.forEach.call(chips.querySelectorAll(".lf-chip"), function (c) { c.classList.toggle("is-active", c === chip); });
        paintGrid();
      });
    }

    // ---- modal wiring ----
    var m = $("lfModal");
    if (m) {
      m.addEventListener("click", function (e) {
        if (e.target.closest("[data-close]")) { closeModal(); }
      });
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && !m.classList.contains("hidden")) { closeModal(); }
      });
    }
    if ($("lfTypeInstead")) {
      $("lfTypeInstead").addEventListener("change", function (e) {
        var on = e.target.checked;
        if ($("lfModalFields")) { $("lfModalFields").classList.toggle("hidden", on); }
        if ($("lfModalProse")) { $("lfModalProse").classList.toggle("hidden", !on); }
      });
    }
    // ONE handler; the flag decides generate vs confirm (never two bindings on one button).
    if ($("lfModalGen")) { $("lfModalGen").addEventListener("click", function () { modalFill(modalConfirmPending); }); }
    if ($("lfModalCopy")) { $("lfModalCopy").addEventListener("click", function () { var t = $("lfModalText"); if (t && navigator.clipboard) { navigator.clipboard.writeText(t.textContent || ""); } }); }
    if ($("lfModalDownload")) { $("lfModalDownload").addEventListener("click", downloadDraft); }
    if ($("lfModalDone")) { $("lfModalDone").addEventListener("click", function () { closeModal(); }); }

    loadForms();
    loadStatus();
  });
})();
