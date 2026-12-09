/**
 * NIBVOK — Set Up Business module.
 *
 * WHY: the dashboard needs a four-step entity-formation walkthrough (name check,
 * entity filing, EIN, bank account) with per-user progress. Progress is persisted
 * to the backend at /api/creator/business-setup (PUT), keyed by the verified
 * session token — NOT localStorage. A server-side row means the checklist follows
 * the user across devices and cannot be forged by editing browser storage.
 *
 * DATA HONESTY: the page renders the real saved row. When a save fails the UI says
 * so instead of pretending the tick landed. The California Statement of Information
 * countdown uses the SERVER's computed due date (a client clock can be wrong).
 *
 * EXPORT: window.print() against css/business-setup.css @media print rules — no
 * PDF library, no CDN. Only #bsPrint (the personalized checklist) is on paper.
 */
(function () {
  const API_BASE = window.NIBVOK_API_BASE || window.location.origin;
  const token = () => localStorage.getItem('nibvok_token') || '';
  const STEPS = ['s1', 's2', 's3', 's4'];

  let state = { business_name: '', entity_type: '', state: '', ein: '', formation_date: '', steps: {} };
  let deadline = null;

  function esc(v) {
    if (v == null) return '';
    return String(v).replace(/[&<>"']/g, (c) => (
      { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
    ));
  }

  function toast(msg, kind = 'info') {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.className = 'fixed bottom-6 left-1/2 -translate-x-1/2 rounded-xl px-5 py-3 text-sm font-semibold text-white shadow-lg z-50 ' +
      (kind === 'error' ? 'bg-[#EF4444]' : 'bg-[#10B981]');
    el.classList.remove('hidden');
    setTimeout(() => el.classList.add('hidden'), 3200);
  }

  async function api(path, opts) {
    const t = token();
    if (!t) { window.location.href = '../login.html'; throw new Error('no token'); }
    const res = await fetch(`${API_BASE}${path}`, Object.assign(
      { headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${t}` } }, opts
    ));
    if (res.status === 401) {
      localStorage.removeItem('nibvok_token');
      window.location.href = '../login.html';
      throw new Error('unauthorised');
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.detail || data.error || 'Request failed');
    return data;
  }

  // ------------------------------------------------------------ render
  function fillFields() {
    document.querySelectorAll('[data-field]').forEach((el) => {
      const key = el.dataset.field;
      if (document.activeElement === el) return; // don't fight the user's typing
      el.value = state[key] || '';
    });
  }

  function fillChecks() {
    document.querySelectorAll('[data-key]').forEach((el) => {
      el.checked = !!state.steps[el.dataset.key];
    });
    document.querySelectorAll('[data-complete]').forEach((el) => {
      el.checked = !!state.steps[el.dataset.complete];
    });
  }

  function stepDone(id) { return !!state.steps[id]; }

  function renderSteps() {
    STEPS.forEach((id) => {
      const sec = document.querySelector(`.bs-step[data-step="${id}"]`);
      if (!sec) return;
      const done = stepDone(id);
      sec.classList.toggle('is-complete', done);
      const badge = sec.querySelector('.bs-step__state');
      if (badge) {
        badge.textContent = done ? 'Complete' : 'Not started';
        badge.className = 'bs-step__state rounded-full px-3 py-1 text-xs font-bold ' +
          (done ? 'bg-[#E4F6EE] text-[#0F9D68]' : 'bg-[#F0EFFF] text-[#6C63FF]');
      }
      const box = sec.querySelector('[data-complete]');
      if (box) box.checked = done;
    });
  }

  function renderSummary() {
    const name = (state.business_name || '').trim();
    const nameEl = document.getElementById('bsSummaryName');
    const metaEl = document.getElementById('bsSummaryMeta');
    const done = STEPS.filter(stepDone).length;

    nameEl.textContent = name || 'Add your business name in Step 1';

    const bits = [];
    if (state.entity_type) bits.push(state.entity_type);
    if (state.state) bits.push(state.state);
    metaEl.textContent = bits.length
      ? `${bits.join(' · ')} — ${done} of 4 steps complete.`
      : (done ? `${done} of 4 steps complete.` : 'No steps completed yet.');

    if (done === STEPS.length && name) metaEl.textContent = `Business Setup Complete ✅ — ${metaEl.textContent}`;

    const pct = Math.round((done / STEPS.length) * 100);
    const bar = document.getElementById('bsBar');
    if (bar) bar.style.width = pct + '%';
    const text = document.getElementById('bsBarText');
    if (text) text.textContent = `${done} of 4 steps complete`;
    const wrap = document.getElementById('bsBarWrap');
    if (wrap) wrap.setAttribute('aria-valuenow', String(pct));
  }

  function renderDeadline() {
    const box = document.getElementById('bsDeadline');
    if (!box) return;
    if (!deadline) { box.classList.add('hidden'); return; }
    box.classList.remove('hidden');

    const days = deadline.days_remaining;
    const head = document.getElementById('bsDeadlineHeadline');
    const meta = document.getElementById('bsDeadlineMeta');
    const daysEl = document.getElementById('bsDeadlineDays');
    const label = document.getElementById('bsDeadlineLabel');

    meta.textContent = `Formed ${deadline.formation_date} · Statement of Information due ${deadline.due_date} (within ${deadline.window_days} days of formation).`;

    if (deadline.past_due) {
      box.dataset.tone = 'overdue';
      head.textContent = 'Statement of Information is past due';
      daysEl.textContent = String(Math.abs(days));
      label.textContent = 'days overdue';
      daysEl.className = 'bs-count text-4xl font-black text-[#E03131]';
    } else if (days <= 14) {
      box.dataset.tone = 'warn';
      head.textContent = 'Statement of Information due soon';
      daysEl.textContent = String(days);
      label.textContent = days === 1 ? 'day remaining' : 'days remaining';
      daysEl.className = 'bs-count text-4xl font-black text-[#E8940E]';
    } else {
      box.dataset.tone = 'ok';
      head.textContent = 'Statement of Information deadline countdown';
      daysEl.textContent = String(days);
      label.textContent = 'days remaining';
      daysEl.className = 'bs-count text-4xl font-black text-[#6C63FF]';
    }
  }

  function renderGate(data) {
    const el = document.getElementById('bsGate');
    if (!el) return;
    // ADD-ON GATE (not a plan tier). The module belongs to the "Set Up Business"
    // add-on; the backend decides `gated` from add-on ownership. Enforcement is
    // OFF until that add-on is sellable (placeholder price, no Stripe price ID),
    // so today `gated` is false for everyone and this stays hidden — the module is
    // shown to all users rather than locking anyone out of an unbuyable feature.
    if (!data.gated) { el.classList.add('hidden'); return; }
    el.classList.remove('hidden');
    const addon = data.addon || {};
    // One-time add-ons quote their price without a per-month suffix.
    const price = (addon.price != null)
      ? (addon.recurring
          ? ` ($${addon.price}/mo${addon.price_is_placeholder ? ', placeholder' : ''})`
          : ` ($${addon.price} one-time${addon.price_is_placeholder ? ', placeholder' : ''})`)
      : '';
    el.innerHTML = `This module is part of the <strong>${esc(addon.name || 'Set Up Business')}</strong> ` +
      `add-on${esc(price)}, which is not on your account yet. You can still work through every step — ` +
      `your progress is saved. ` +
      `<a class="font-semibold text-[#6C63FF] underline" href="pricing-dashboard.html">See add-ons</a>.`;
  }

  function renderAll() {
    fillChecks();
    renderSteps();
    renderSummary();
    renderDeadline();
  }

  // ------------------------------------------------------------ save
  let saveTimer = null;
  // Monotonic id of the in-flight save. Debounced typing can start a second PUT
  // while the first is still open; without this the OLDER response can land last,
  // and `state = payload.setup` would then revert fields typed after that request
  // was sent. The server value is an echo of what we sent, so adopting a stale
  // echo can only lose data.
  let saveSeq = 0;
  function save(delay = 500) {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(doSave, delay);
  }

  async function doSave() {
    const msg = document.getElementById('bsSaveMsg');
    const mySeq = ++saveSeq;
    const sent = JSON.stringify(state);
    try {
      const payload = await api('/api/creator/business-setup', {
        method: 'PUT',
        body: sent,
      });
      // Stale: a newer save started, or the user edited while this was in
      // flight. Adopting this response would overwrite newer input, so drop it
      // and let the newer save (or the next debounce) persist instead.
      if (mySeq !== saveSeq || JSON.stringify(state) !== sent) return;
      state = payload.setup || state;
      deadline = payload.deadline || null;
      renderAll();
      if (msg) msg.textContent = 'Saved';
    } catch (err) {
      // A superseded request must not report failure on top of a newer one.
      if (mySeq !== saveSeq) return;
      // Say the save failed rather than leaving a tick that looks persisted.
      if (msg) msg.textContent = 'Could not save — retrying is safe.';
      toast('Could not save your progress: ' + err.message, 'error');
    }
  }

  // ------------------------------------------------------------ print
  function tick(on) { return on ? '☑' : '☐'; }

  function checklistBlock(id, title, items) {
    const rows = items.map(([key, label]) =>
      `<li><span class="bs-p-tick">${tick(!!state.steps[key])}</span> ${esc(label)}</li>`
    ).join('');
    return `<h2>${esc(title)}</h2><ul>${rows}</ul>`;
  }

  // Same copy as the page checklists, in print order.
  const PRINT_ITEMS = {
    s1: [
      ['s1-domain', 'A name availability check was run (domain / USPTO / EUIPO / phonetic).'],
      ['s1-registry', 'The state business registry was searched for similar names.'],
      ['s1-dotcom', 'The .com domain is available.'],
      ['s1-clearance', 'A first-pass clearance result is in hand (not the same as attorney clearance).'],
    ],
    s2: [
      ['s2-structure', 'A legal structure was chosen.'],
      ['s2-articles', 'Articles of Organization / Incorporation were filed with the Secretary of State.'],
      ['s2-si', 'Statement of Information filed (due within 90 days in California).'],
      ['s2-agreement', 'Operating Agreement (LLC) or Bylaws (Corp) drafted.'],
    ],
    s3: [
      ['s3-irs', 'Applied at irs.gov/EIN.'],
      ['s3-ss4', 'Form SS-4 completed online in one sitting.'],
      ['s3-info', 'All SS-4 information gathered.'],
      ['s3-receive', 'EIN received; confirmation PDF downloaded and saved.'],
      ['s3-fax', 'If filing by fax instead: SS-4 sent (4–6 weeks).'],
    ],
    s4: [
      ['s4-choose', 'Bank chosen.'],
      ['s4-docs', 'Required documents gathered.'],
      ['s4-name', 'Account opened in the legal business name (matches the EIN).'],
      ['s4-card', 'Business debit card and checks ordered.'],
      ['s4-email', 'Separate business email address set up for bank correspondence.'],
    ],
    summary: [
      ['sum-name', 'Name cleared at state + USPTO + domain'],
      ['sum-articles', 'Articles of Organization / Incorporation filed'],
      ['sum-si', 'Statement of Information filed (within 90 days in CA)'],
      ['sum-agreement', 'Operating Agreement or Bylaws drafted and signed'],
      ['sum-ein', 'EIN obtained from IRS'],
      ['sum-einpdf', 'EIN confirmation PDF saved'],
      ['sum-bank', 'Business bank account opened in entity name'],
      ['sum-debit', 'Debit card and checks ordered'],
      ['sum-email', 'Separate business email set up'],
      ['sum-commingle', 'No personal expenses run through the business account'],
    ],
  };

  function completedDates() {
    const rows = STEPS
      .filter(stepDone)
      .map((id, i) => {
        const at = state.steps[id + '_completed_at'];
        const label = ['Name Check', 'Entity Filing', 'EIN', 'Bank Account'][STEPS.indexOf(id)];
        return `<li>Step ${STEPS.indexOf(id) + 1} — ${esc(label)}: completed${at ? ' ' + esc(String(at).slice(0, 10)) : ''}</li>`;
      });
    return rows.length ? rows.join('') : '<li>No steps marked complete yet.</li>';
  }

  function buildPrint() {
    const el = document.getElementById('bsPrint');
    if (!el) return;
    const name = (state.business_name || '').trim() || '(business name not entered)';
    const due = deadline
      ? `<div class="bs-p-box"><strong>California Statement of Information:</strong> due ${esc(deadline.due_date)} — ` +
        (deadline.past_due
          ? `${Math.abs(deadline.days_remaining)} days overdue.`
          : `${deadline.days_remaining} days remaining.`) + '</div>'
      : '';

    el.innerHTML = `
      <h1>Set Up Business — Personalized Checklist</h1>
      <p class="bs-p-meta"><strong>Business:</strong> ${esc(name)}</p>
      <p class="bs-p-meta"><strong>Entity type:</strong> ${esc(state.entity_type || '—')}</p>
      <p class="bs-p-meta"><strong>State of formation:</strong> ${esc(state.state || '—')}</p>
      <p class="bs-p-meta"><strong>Formation date:</strong> ${esc(state.formation_date || '—')}</p>
      <p class="bs-p-meta"><strong>EIN:</strong> ${esc(state.ein || '—')}</p>
      <p class="bs-p-meta"><strong>Generated:</strong> ${new Date().toISOString().slice(0, 10)}</p>
      ${checklistBlock('s1', 'Step 1 — Check Your Business Name', PRINT_ITEMS.s1)}
      ${checklistBlock('s2', 'Step 2 — Determine Your Structure and File the Entity', PRINT_ITEMS.s2)}
      ${checklistBlock('s3', 'Step 3 — Get Your EIN', PRINT_ITEMS.s3)}
      ${checklistBlock('s4', 'Step 4 — Open a Business Bank Account', PRINT_ITEMS.s4)}
      ${checklistBlock('summary', 'Summary Checklist', PRINT_ITEMS.summary)}
      <h2>Completion dates</h2><ul>${completedDates()}</ul>
      ${due}
      <p class="bs-p-note">Generated by NIBVOK — Set Up Business. This is a personalized
      checklist, not legal or tax advice. Fees and deadlines are illustrative and change;
      confirm current figures with your state and the IRS.</p>`;
  }

  // ------------------------------------------------------------ wire
  function wire() {
    document.querySelectorAll('.bs-step__toggle').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sec = btn.closest('.bs-step');
        const open = sec.classList.toggle('is-open');
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    });

    document.querySelectorAll('[data-field]').forEach((el) => {
      el.addEventListener('input', () => {
        state[el.dataset.field] = el.value;
        renderSummary();
        save();
      });
      el.addEventListener('change', () => {
        state[el.dataset.field] = el.value;
        renderSummary();
        save(0);
      });
    });

    document.querySelectorAll('[data-key]').forEach((el) => {
      el.addEventListener('change', () => {
        state.steps[el.dataset.key] = el.checked;
        save(0);
      });
    });

    document.querySelectorAll('[data-complete]').forEach((el) => {
      el.addEventListener('change', () => {
        const id = el.dataset.complete;
        state.steps[id] = el.checked;
        // Stamp completion time so the exported checklist can show the dates.
        if (el.checked) state.steps[id + '_completed_at'] = new Date().toISOString();
        else delete state.steps[id + '_completed_at'];
        renderSteps();
        renderSummary();
        save(0);
      });
    });

    document.getElementById('bsPrintBtn')?.addEventListener('click', () => {
      buildPrint();
      window.print();
    });

    document.getElementById('logoutBtn')?.addEventListener('click', (e) => {
      e.preventDefault();
      localStorage.removeItem('nibvok_token');
      window.location.href = '../login.html';
    });
  }

  // ------------------------------------------------------------ boot
  async function load() {
    try {
      const data = await api('/api/creator/business-setup');
      state = data.setup || state;
      deadline = data.deadline || null;
      renderGate(data);
      fillFields();
      renderAll();
      // Open the first incomplete step so the next action is obvious.
      const next = STEPS.find((id) => !stepDone(id)) || 's1';
      const sec = document.querySelector(`.bs-step[data-step="${next}"]`);
      if (sec) {
        sec.classList.add('is-open');
        sec.querySelector('.bs-step__toggle')?.setAttribute('aria-expanded', 'true');
      }
      buildPrint();
    } catch (err) {
      toast('Could not load your setup: ' + err.message, 'error');
      // The module still renders so the guidance is readable; saves will surface
      // their own error if the API stays down.
      renderAll();
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    wire();
    load();
  });
})();
