/**
 * NIBVOK Creator screens — Audience, Analytics, Profile, Email List, Media Kit, Referral.
 *
 * WHY: the illustrated book sends readers to these six screens by name. Five had no
 * page in the app, and Analytics existed only as an operator-only admin page, so
 * following the book dead-ended on a 404.
 *
 * DATA HONESTY: every value rendered comes from /api/creator/*. Where a number needs a
 * platform sync that has not happened, the field is null and this shows "Not synced
 * yet" — it never substitutes a plausible-looking figure.
 */
(function () {
  const API_BASE = window.NIBVOK_API_BASE || window.location.origin;

  const token = () => localStorage.getItem('nibvok_token') || '';

  function esc(v) {
    if (v == null) return '';
    return String(v).replace(/[&<>"']/g, (c) => (
      { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
    ));
  }

  // A null/absent metric is "not synced yet", never a fake 0.
  function num(v) {
    return (v === null || v === undefined) ? '<span class="text-[#9CA3AF]">Not synced yet</span>' : esc(v);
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

  function toast(msg, kind = 'info') {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.className = 'fixed bottom-6 left-1/2 -translate-x-1/2 rounded-xl px-5 py-3 text-sm font-semibold text-white shadow-lg z-50 ' +
      (kind === 'error' ? 'bg-[#EF4444]' : 'bg-[#10B981]');
    el.classList.remove('hidden');
    setTimeout(() => el.classList.add('hidden'), 3200);
  }

  function fill(id, html) {
    const el = document.getElementById(id);
    if (el) el.innerHTML = html;
  }

  function statCard(label, value, detail = '') {
    return `<div class="rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-[0_4px_20px_rgba(0,0,0,0.08)] dark:border-[#2a2a40] dark:bg-[#1a1a2e]">
      <p class="text-xs font-bold uppercase tracking-[0.08em] text-[#6B7280]">${esc(label)}</p>
      <p class="mt-1 text-3xl font-black">${value}</p>
      ${detail ? `<p class="mt-1 text-sm text-[#6B7280]">${esc(detail)}</p>` : ''}
    </div>`;
  }

  // ------------------------------------------------------------------ audience
  const audience = {
    async load() {
      const d = await api('/api/creator/audience');
      fill('summary', [
        statCard('Connected accounts', esc(d.totals.accounts_connected)),
        statCard('Followers', num(d.totals.followers)),
        statCard('Avg engagement', d.totals.avg_engagement_rate == null ? num(null) : esc(d.totals.avg_engagement_rate) + '%'),
        statCard('Email subscribers', esc(d.totals.email_subscribers)),
      ].join(''));

      if (!d.accounts.length) {
        fill('accounts', `<tr><td colspan="4" class="px-4 py-8 text-center text-[#6B7280]">
          No accounts connected yet. Connect one in <a class="font-semibold text-[#6C63FF] underline" href="growth-tools.html">Growth Tools</a>.</td></tr>`);
      } else {
        fill('accounts', d.accounts.map((a) => `<tr class="border-b border-[#F3F4F6] dark:border-[#2a2a40]">
          <td class="px-4 py-3 font-semibold">${esc(a.platform)}</td>
          <td class="px-4 py-3">${esc(a.account_name || '—')}</td>
          <td class="px-4 py-3">${num(a.followers)}</td>
          <td class="px-4 py-3">${a.engagement_rate == null ? num(null) : esc(a.engagement_rate) + '%'}</td>
        </tr>`).join(''));
      }
      if (d.note) fill('note', `<p class="rounded-xl bg-[#F0EFFF] px-4 py-3 text-sm text-[#6C63FF]">${esc(d.note)}</p>`);
    },
  };

  // ----------------------------------------------------------------- analytics
  //
  // Everything on this screen comes from /api/creator/analytics. Each section
  // prints its own provenance line (`d.sources[...]`) so a reader knows exactly
  // which table produced a number. A source with no rows renders an honest empty
  // state; a source that does not exist at all renders "Not tracked" — never a
  // made-up figure. `apify_demo` leads are labelled synthetic and are NOT folded
  // into the real-lead total.
  function sourceLine(text) {
    if (!text) return '';
    return `<p class="mt-3 text-xs text-[#6B7280] dark:text-[#9aa4b2]">` +
      `<i class="fas fa-database mr-1.5 text-[#6C63FF]"></i>Source: ${esc(text)}</p>`;
  }
  function emptyRow(cols, msg) {
    return `<tr><td colspan="${cols}" class="px-4 py-8 text-center text-[#6B7280]">${msg}</td></tr>`;
  }
  function tableWrap(head, body) {
    return `<div class="rounded-2xl border border-[#E5E7EB] bg-white shadow-[0_4px_20px_rgba(0,0,0,0.08)] dark:border-[#2a2a40] dark:bg-[#1a1a2e] overflow-x-auto">` +
      `<table class="w-full text-left text-sm"><thead class="border-b border-[#E5E7EB] text-xs uppercase text-[#6B7280] dark:border-[#2a2a40]">` +
      `<tr>${head.map((h) => `<th class="px-4 py-3">${esc(h)}</th>`).join('')}</tr></thead>` +
      `<tbody>${body}</tbody></table></div>`;
  }
  function cell(v) { return `<td class="px-4 py-3">${v}</td>`; }

  const analytics = {
    async load() {
      const d = await api('/api/creator/analytics');
      const S = d.sources || {};
      const A = d.audience || {};
      const C = d.content_performance || {};
      const E = d.engagement || {};
      const L = d.leads || {};
      const F = d.funnel || {};
      const R = d.revenue || {};
      const T = d.tokens || {};
      const G = d.growth || {};

      // ---- headline KPIs (real values only) ----
      fill('kpis', [
        statCard('Followers', num(A.followers)),
        statCard('Renders created', esc((C.ai_jobs_total || 0) + (C.pipeline_jobs_total || 0))),
        statCard('Chat turns', esc(E.chat_turns || 0)),
        statCard('Token balance', esc(T.balance || 0)),
      ].join(''));
      fill('kpis-source', sourceLine(S.audience && S.content_performance ? 'connected_platforms + ai_jobs + pipeline_jobs + chat_messages + users.tokens (your account)' : ''));

      // ---- 1. Audience / traffic ----
      fill('audience', [
        statCard('Connected accounts', esc(A.accounts_connected || 0)),
        statCard('Followers', num(A.followers)),
        statCard('Avg engagement', A.avg_engagement_rate == null ? num(null) : esc(A.avg_engagement_rate) + '%'),
        statCard('Email subscribers', esc(A.email_subscribers || 0)),
        statCard('Page views', A.page_views == null ? '<span class="text-[#9CA3AF]">Not tracked</span>' : esc(A.page_views)),
      ].join(''));
      fill('audience-table', tableWrap(['Platform', 'Account', 'Followers', 'Engagement', 'Last synced'],
        (A.accounts && A.accounts.length)
          ? A.accounts.map((a) => `<tr class="border-b border-[#F3F4F6] dark:border-[#2a2a40]">` +
              cell(esc(a.platform)) + cell(esc(a.account_name || '—')) + cell(num(a.followers)) +
              cell(a.engagement_rate == null ? num(null) : esc(a.engagement_rate) + '%') +
              cell(esc(a.last_synced || '—')) + `</tr>`).join('')
          : emptyRow(5, 'No accounts connected yet. Connect one in <a class="font-semibold text-[#6C63FF] underline" href="growth-tools.html">Growth Tools</a>.')));
      fill('audience-source', sourceLine(S.audience) +
        (A.page_views == null ? '<p class="mt-1 text-xs text-[#9CA3AF]">Page views / sessions: not tracked — this app has no first-party page-view source (an estimate would be a guess).</p>' : ''));

      // ---- 2. Content performance ----
      fill('content-perf', [
        statCard('AI jobs', esc(C.ai_jobs_total || 0)),
        statCard('Pipeline runs', esc(C.pipeline_jobs_total || 0)),
        statCard('Published', esc(d.content.published || 0)),
        statCard('Scheduled', esc(d.content.scheduled || 0)),
      ].join(''));
      const aiRows = (C.ai_jobs && C.ai_jobs.length)
        ? C.ai_jobs.map((r) => `<tr class="border-b border-[#F3F4F6] dark:border-[#2a2a40]">` +
            cell(esc(r.media_kind)) + cell(esc(r.status)) + cell(esc(r.n)) + cell(esc(r.tokens)) + `</tr>`).join('')
        : emptyRow(4, 'No AI jobs recorded yet.');
      const plRows = (C.pipeline_jobs && C.pipeline_jobs.length)
        ? C.pipeline_jobs.map((r) => `<tr class="border-b border-[#F3F4F6] dark:border-[#2a2a40]">` +
            cell(esc(r.status)) + cell(esc(r.n)) + `</tr>`).join('')
        : emptyRow(2, 'No pipeline runs recorded yet.');
      fill('content-tables',
        tableWrap(['Media type', 'Status', 'Jobs', 'Tokens'], aiRows) +
        tableWrap(['Pipeline status', 'Runs'], plRows));
      fill('content-source', sourceLine(S.content_performance));

      // ---- 3. Engagement ----
      fill('engagement', [
        statCard('Conversations', esc(E.chat_conversations || 0)),
        statCard('Chat turns', esc(E.chat_turns || 0)),
        statCard('Your turns', esc(E.chat_user_turns || 0)),
        statCard('Plugins connected', esc(E.plugins_connected || 0)),
        statCard('Connector calls', E.connector_calls == null ? '<span class="text-[#9CA3AF]">Not tracked</span>' : esc(E.connector_calls)),
      ].join(''));
      fill('engagement-plugins', tableWrap(['Plugin provider', 'Account'],
        (E.plugins && E.plugins.length)
          ? E.plugins.map((p) => `<tr class="border-b border-[#F3F4F6] dark:border-[#2a2a40]">` +
              cell(esc(p.provider_id || '—')) + cell(esc(p.account_label || '—')) + `</tr>`).join('')
          : emptyRow(2, 'No plugins connected yet. Add one in <a class="font-semibold text-[#6C63FF] underline" href="plugins.html">Plugins</a>.')));
      fill('engagement-source', sourceLine(S.engagement) +
        (E.connector_calls == null ? '<p class="mt-1 text-xs text-[#9CA3AF]">Connector calls: not tracked — connectors run read-only and no usage is persisted.</p>' : ''));

      // ---- 4. Leads & funnel ----
      fill('leads', [
        statCard('Real leads', esc(L.real_total || 0)),
        statCard('Synthetic (apify_demo)', esc(L.synthetic_total || 0), 'Not real prospects'),
        statCard('Magnets with leads', esc((L.by_magnet || []).filter((m) => m.magnet_slug).length)),
      ].join(''));
      const synthSet = new Set(L.synthetic_sources || []);
      fill('leads-sources-table', tableWrap(['Source', 'Leads', 'Kind'],
        (L.by_source && L.by_source.length)
          ? L.by_source.map((r) => {
              const synthetic = synthSet.has(r.source);
              return `<tr class="border-b border-[#F3F4F6] dark:border-[#2a2a40]">` +
                cell(esc(r.source || '(unattributed)')) + cell(esc(r.n)) +
                cell(synthetic
                  ? '<span class="rounded-md bg-[#FEF3C7] px-2 py-0.5 text-xs font-semibold text-[#92400E]">synthetic — not real</span>'
                  : '<span class="text-[#10B981]">real</span>') + `</tr>`;
            }).join('')
          : emptyRow(3, 'No leads captured yet.')));
      fill('leads-magnets-table', tableWrap(['Magnet', 'Leads'],
        (L.by_magnet && L.by_magnet.length)
          ? L.by_magnet.map((r) => `<tr class="border-b border-[#F3F4F6] dark:border-[#2a2a40]">` +
              cell(esc(r.magnet_slug || '(unattributed)')) + cell(esc(r.n)) + `</tr>`).join('')
          : emptyRow(2, 'No leads captured yet.')));
      const funnelOrder = F.stage_order || [];
      const stageMap = {};
      (F.stages || []).forEach((s) => { stageMap[s.stage] = s.people; });
      fill('leads-funnel-table', tableWrap(['Stage', 'People (distinct addresses)'],
        funnelOrder.length
          ? funnelOrder.map((st) => {
              const v = (st === 'view') ? null : (stageMap[st] || 0);
              return `<tr class="border-b border-[#F3F4F6] dark:border-[#2a2a40]">` +
                cell(esc(st)) + cell(v === null ? '<span class="text-[#9CA3AF]">no source — not measured</span>' : esc(v)) + `</tr>`;
            }).join('')
          : emptyRow(2, 'No funnel events recorded yet.')));
      fill('leads-source', sourceLine(S.leads) + ' ' + sourceLine(S.funnel) +
        '<p class="mt-1 text-xs text-[#9CA3AF]">`apify_demo` rows are synthetic (no Apify token) and are counted separately, never as real prospects.</p>');

      // ---- 5. Store & revenue ----
      fill('revenue', [
        statCard('Products listed', esc(d.store.products_listed || 0)),
        statCard('Store views', esc(d.store.views || 0)),
        statCard('Purchases', esc(d.store.purchases || 0)),
        statCard('Store revenue', '$' + esc(d.store.revenue || 0)),
        statCard('Platform orders', esc(R.orders_total || 0)),
        statCard('Paid payments', esc(R.payments_paid || 0)),
      ].join(''));
      fill('revenue-products', tableWrap(['Product / SKU', 'Orders'],
        (R.top_products && R.top_products.length)
          ? R.top_products.map((r) => `<tr class="border-b border-[#F3F4F6] dark:border-[#2a2a40]">` +
              cell(esc(r.sku)) + cell(esc(r.n)) + `</tr>`).join('')
          : emptyRow(2, 'No store orders recorded yet.')));
      fill('daily', (d.daily && d.daily.length)
        ? d.daily.map((r) => `<tr class="border-b border-[#F3F4F6] dark:border-[#2a2a40]">` +
            cell(esc(r.date)) + cell(esc(r.views)) + cell(esc(r.clicks)) +
            cell(esc(r.purchases)) + cell('$' + esc(r.revenue)) + `</tr>`).join('')
        : emptyRow(5, 'No store activity recorded yet. List a product in the <a class="font-semibold text-[#6C63FF] underline" href="ai-store.html">AI Store</a> to start tracking.'));
      fill('revenue-source', sourceLine(S.revenue) +
        '<p class="mt-1 text-xs text-[#9CA3AF]">Revenue is shown only where an amount is stored; payment rows here carry no amount, so most revenue reads $0 rather than a computed estimate.</p>');

      // ---- 6. Tokens ----
      fill('tokens', [
        statCard('Balance', esc(T.balance || 0)),
        statCard('Spent (total)', esc(T.spent_total || 0)),
        statCard('Spent on AI jobs', esc(T.spent_ai_jobs || 0)),
        statCard('Spent on pipeline', esc(T.spent_pipeline || 0)),
        statCard('Granted (paid)', esc(T.granted_paid || 0)),
      ].join(''));
      fill('tokens-source', sourceLine(S.tokens));

      // ---- 7. Growth ----
      fill('growth', [
        statCard('Signups (total)', esc(G.signups_total || 0)),
        statCard('Completed', esc(((G.by_step || []).find((s) => s.step === 'complete') || {}).n || 0)),
        statCard('Pending verification', esc(((G.by_step || []).find((s) => s.step === 'verify_email') || {}).n || 0)),
      ].join(''));
      fill('growth-table', tableWrap(['Day', 'Signups'],
        (G.by_day && G.by_day.length)
          ? G.by_day.map((r) => `<tr class="border-b border-[#F3F4F6] dark:border-[#2a2a40]">` +
              cell(esc(r.day)) + cell(esc(r.n)) + `</tr>`).join('')
          : emptyRow(2, 'No signups recorded yet.')));
      fill('growth-source', sourceLine(S.growth) +
        '<p class="mt-1 text-xs text-[#9CA3AF]">`users.created_at` is empty in this database, so signup dates come from the `signup_flow` table.</p>');
    },
  };

  // ------------------------------------------------------------------- profile
  const profile = {
    data: null,
    async load() {
      const d = await api('/api/creator/profile');
      this.data = d;
      const a = d.account, p = d.profile;
      fill('account', [
        statCard('Plan', esc(String(a.plan).toUpperCase())),
        statCard('Tokens', esc(a.tokens)),
        statCard('Products listed', esc(d.stats.products_listed)),
        statCard('Profile complete', esc(d.completeness) + '%'),
      ].join(''));
      for (const k of ['first_name', 'last_name', 'username', 'bio', 'location',
                       'website', 'industry', 'skills', 'interests', 'social_links']) {
        const el = document.getElementById('f_' + k);
        if (el) el.value = (k in a ? a[k] : p[k]) || '';
      }
      const em = document.getElementById('f_email');
      if (em) em.value = a.email || '';
      fill('completeBar', `<div class="h-2 w-full rounded-full bg-[#E5E7EB]"><div class="h-2 rounded-full bg-[#6C63FF]" style="width:${esc(d.completeness)}%"></div></div>`);
    },
    async save(e) {
      e.preventDefault();
      const body = {};
      for (const k of ['first_name', 'last_name', 'username', 'bio', 'location',
                       'website', 'industry', 'skills', 'interests', 'social_links']) {
        const el = document.getElementById('f_' + k);
        if (el) body[k] = el.value;
      }
      try {
        const d = await api('/api/creator/profile', { method: 'PUT', body: JSON.stringify(body) });
        toast('Profile saved.');
        fill('completeBar', `<div class="h-2 w-full rounded-full bg-[#E5E7EB]"><div class="h-2 rounded-full bg-[#6C63FF]" style="width:${esc(d.completeness)}%"></div></div>`);
      } catch (err) { toast(err.message, 'error'); }
    },
  };

  // ---------------------------------------------------------------- email list
  // Parse pasted text or a CSV/TXT file into {email, name} objects.
  // Forgiving by design: one address per line, OR "email,name" (name optional).
  // Skips blanks + header rows; never invents an address.
  function parseContactsText(text) {
    const out = [];
    const seen = {};
    String(text || '').split(/\r?\n/).forEach((line, idx) => {
      line = line.trim();
      if (!line) return;
      // split on a comma or semicolon; first cell = email, rest = name/company
      const parts = line.split(/[,;\t]/).map((s) => s.trim().replace(/^"|"$/g, ''));
      const email = (parts[0] || '').toLowerCase();
      if (!email || email.indexOf('@') < 0) return;                 // header or junk
      if (/^email(\s*address)?$/.test(email)) return;                // common header row
      if (seen[email]) return;
      seen[email] = 1;
      out.push({ email: parts[0].trim(), name: (parts[1] || '').trim() });
    });
    return out;
  }

  const emailList = {
    async load() {
      const d = await api('/api/creator/contacts');
      fill('summary', [
        statCard('Total contacts', esc(d.totals.total)),
        statCard('Subscribed', esc(d.totals.subscribed)),
        statCard('Unsubscribed', esc(d.totals.unsubscribed)),
      ].join(''));
      if (!d.contacts.length) {
        fill('contacts', `<tr><td colspan="4" class="px-4 py-8 text-center text-[#6B7280]">
          Your list is empty. Add your first contact above.</td></tr>`);
      } else {
        fill('contacts', d.contacts.map((c) => `<tr class="border-b border-[#F3F4F6] dark:border-[#2a2a40]">
          <td class="px-4 py-3 font-semibold">${esc(c.email)}</td>
          <td class="px-4 py-3">${esc(c.name || '—')}</td>
          <td class="px-4 py-3">${esc(c.source)}</td>
          <td class="px-4 py-3">
            <button class="text-[#EF4444] hover:underline" onclick="creator.emailList.remove(${c.id})">Remove</button>
          </td>
        </tr>`).join(''));
      }
    },
    async add(e) {
      e.preventDefault();
      const email = document.getElementById('c_email').value.trim();
      const name = document.getElementById('c_name').value.trim();
      if (!email) return toast('Enter an email address.', 'error');
      try {
        await api('/api/creator/contacts', { method: 'POST', body: JSON.stringify({ email, name }) });
        document.getElementById('c_email').value = '';
        document.getElementById('c_name').value = '';
        toast('Contact added.');
        await this.load();
      } catch (err) { toast(err.message, 'error'); }
    },
    async importFile(file) {
      if (!file) return;
      let text = '';
      try { text = await file.text(); } catch (e) { return toast('Could not read that file.', 'error'); }
      const contacts = parseContactsText(text);
      if (!contacts.length) return toast('No email addresses found in that file.', 'error');
      await this.importContacts(contacts);
    },
    async importPaste() {
      const box = document.getElementById('importText');
      const raw = box ? box.value : '';
      const contacts = parseContactsText(raw);
      if (!contacts.length) return toast('Paste at least one email address.', 'error');
      await this.importContacts(contacts);
      if (box) box.value = '';
    },
    async importContacts(contacts) {
      try {
        const d = await api('/api/creator/contacts/import', {
          method: 'POST',
          body: JSON.stringify({ contacts: contacts, source: 'import' }),
        });
        const bits = [`Imported ${d.imported}`];
        if (d.duplicates) bits.push(`skipped ${d.duplicates} duplicate${d.duplicates > 1 ? 's' : ''}`);
        if (d.invalid_count) bits.push(`${d.invalid_count} invalid`);
        toast(bits.join(', ') + '.');
        const fb = document.getElementById('importFeedback');
        if (fb) fb.textContent = bits.join(', ') + '.';
        await this.load();
      } catch (err) { toast(err.message, 'error'); }
    },
    async remove(id) {
      try {
        await api('/api/creator/contacts/' + id, { method: 'DELETE' });
        toast('Contact removed.');
        await this.load();
      } catch (err) { toast(err.message, 'error'); }
    },
  };

  // ----------------------------------------------------------------- media kit
  const mediaKit = {
    async load() {
      const d = await api('/api/creator/media-kit');
      const h = d.highlights;
      fill('kit', `<div class="rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-[0_4px_20px_rgba(0,0,0,0.08)] dark:border-[#2a2a40] dark:bg-[#1a1a2e]">
        <h2 class="text-2xl font-black">${esc(d.display_name)}</h2>
        ${d.tagline ? `<p class="mt-2 text-[#6B7280]">${esc(d.tagline)}</p>` : ''}
        <div class="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          ${statCard('Followers', num(h.followers))}
          ${statCard('Subscribers', esc(h.email_subscribers))}
          ${statCard('Products', esc(h.products_listed))}
          ${statCard('Content items', esc(h.content_items))}
        </div>
        <dl class="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 text-sm">
          <div><dt class="font-bold text-[#6B7280]">Location</dt><dd>${esc(d.location || '—')}</dd></div>
          <div><dt class="font-bold text-[#6B7280]">Industry</dt><dd>${esc(d.industry || '—')}</dd></div>
          <div><dt class="font-bold text-[#6B7280]">Website</dt><dd>${esc(d.website || '—')}</dd></div>
          <div><dt class="font-bold text-[#6B7280]">Platforms</dt><dd>${h.platforms.length ? h.platforms.map(esc).join(', ') : '—'}</dd></div>
        </dl>
        ${d.note ? `<p class="mt-4 rounded-xl bg-[#F0EFFF] px-4 py-3 text-sm text-[#6C63FF]">${esc(d.note)}</p>` : ''}
        <p class="mt-5 text-xs text-[#6B7280]">Tip: fill in your bio, location and links on your
          <a class="font-semibold text-[#6C63FF] underline" href="profile.html">Profile</a> to strengthen this kit.</p>
      </div>`);
    },
  };

  // ------------------------------------------------------------------ referral
  const referral = {
    async load() {
      const d = await api('/api/creator/referral');
      if (!d.eligible) {
        fill('summary', `<div class="rounded-2xl border border-[#E5E7EB] bg-white p-6 dark:border-[#2a2a40] dark:bg-[#1a1a2e]">
          <h2 class="text-lg font-extrabold">Referral program</h2>
          <p class="mt-2 text-[#6B7280]">${esc(d.message)}</p>
          <a class="mt-4 inline-block rounded-[10px] bg-[#6C63FF] px-5 py-2.5 text-sm font-semibold text-white" href="ai-store.html">See plans</a>
        </div>`);
        return;
      }
      // The FTC disclosure opt-in is a hard gate: without it the backend returns no
      // code and no earnings, so there is nothing to render but the way to accept.
      if (d.disclosure_required) {
        fill('summary', `<div class="rounded-2xl border border-[#E5E7EB] bg-white p-6 dark:border-[#2a2a40] dark:bg-[#1a1a2e]">
          <h2 class="text-lg font-extrabold">Before you join the referral program</h2>
          <p class="mt-2 text-[#6B7280]">You have a material connection to NIBVOK because you earn commission on referrals, and the FTC requires you to disclose it in every promotion. Read and accept the disclosure requirements to get your link.</p>
          <a class="mt-4 inline-block rounded-[10px] bg-[#6C63FF] px-5 py-2.5 text-sm font-semibold text-white" href="referral-disclosure.html">Read and accept the disclosure</a>
        </div>`);
        fill('code', '');
        return;
      }
      fill('summary', [
        statCard('Referrals', esc(d.totals.referrals)),
        statCard('Paid referrals', esc(d.totals.paid_referrals)),
        statCard('Commission earned', '$' + esc(d.totals.commission_earned)),
        statCard('Pending', '$' + esc(d.totals.pending_commission)),
        statCard('Paid out', '$' + esc(d.totals.paid_commission)),
      ].join(''));
      fill('code', d.share_url
        ? `<p class="text-sm text-[#6B7280]">Your share link</p>
           <input readonly class="mt-1 w-full rounded-[10px] border border-[#E5E7EB] px-4 py-3 font-mono text-sm dark:border-[#2a2a40] dark:bg-[#0f0e17]" value="${esc(d.share_url)}">`
        : `<p class="text-[#6B7280]">No referral code yet.</p>`);
    },
  };

  // ----------------------------------------------------------------- dashboard
  // Layout follows the dashboard Gumball specified (August 2026 spec: welcome banner,
  // toolkit, stock strip, four stat cards, recent projects, token packages, recent
  // activity). His numbers are MOCK placeholders (42 videos / 18.4K views / 247 tokens)
  // so none of them are copied: every figure below comes from /api/creator/dashboard,
  // and a creator with no rows yet sees a real zero and an honest empty state.
  const STATUS_TONE = {
    published: 'bg-[#10B981]/12 text-[#059669]',
    draft: 'bg-[#6B7280]/12 text-[#6B7280]',
    processing: 'bg-[#F59E0B]/12 text-[#B45309]',
    scheduled: 'bg-[#6C63FF]/12 text-[#5A52D5]',
    failed: 'bg-[#EF4444]/12 text-[#DC2626]',
  };

  function statusBadge(status) {
    const s = String(status || 'draft').toLowerCase();
    const tone = STATUS_TONE[s] || STATUS_TONE.draft;
    return `<span class="rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide ${tone}">${esc(s)}</span>`;
  }

  function emptyRow(cols, msg) {
    return `<tr><td colspan="${cols}" class="px-4 py-8 text-center text-[#6B7280]">${esc(msg)}</td></tr>`;
  }

  const dashboard = {
    async load() {
      const d = await api('/api/creator/dashboard');
      const c = d.cards, x = d.content;

      fill('dashName', esc(d.creator.first_name));
      fill('dashMeta', `${esc(c.tokens_available)} tokens · ${esc(String(d.creator.plan).toUpperCase())} plan`);
      fill('tokenBalance', esc(c.tokens_available));

      // Four stat cards. engagement_rate is null until a platform sync exists, which
      // num() renders as "Not synced yet" rather than a fabricated percentage.
      fill('dashSummary', [
        statCard('Videos created', esc(c.videos_created)),
        statCard('Total views', esc(c.views)),
        statCard('Engagement', c.engagement_rate == null ? num(null)
          : esc(c.engagement_rate) + '%'),
        statCard('Tokens available', esc(c.tokens_available)),
      ].join(''));

      fill('dashToolkit', [
        ['fa-wand-magic-sparkles', 'Social Media Content Studio',
         'Create AI video and images, then publish to your platforms.', 'create-video.html'],
        ['fa-clone', 'Auto-Repurpose (1 → 5+)',
         'Turn one piece of content into 5+ platform-specific versions.', 'growth-tools.html'],
        ['fa-calendar-check', 'Smart Scheduling',
         'Schedule posts across platforms at the best times.', 'growth-tools.html'],
        ['fa-chart-line', 'Analytics',
         'See what is working across your store and content.', 'analytics.html'],
        ['fa-users', 'Audience',
         'The accounts behind your audience, in one place.', 'audience.html'],
        ['fa-coins', 'AI Store',
         'List data products and get paid when they sell.', 'ai-store.html'],
        ['fa-envelope', 'Email List',
         'Build and keep your own contact list.', 'email-list.html'],
        ['fa-book-open', 'Basic Accounting (GL, AP, AR)',
         'General ledger, accounts payable and receivable.', 'accounting.html'],
      ].map(([icon, title, blurb, href]) => `
        <a class="rounded-2xl border border-[#E5E7EB] bg-white p-6 no-underline shadow-[0_4px_20px_rgba(0,0,0,0.08)] hover:border-[#8B83FF] dark:border-[#2a2a40] dark:bg-[#1a1a2e]" href="${href}">
          <i class="fas ${icon} mb-2.5 text-lg text-[#6C63FF]"></i>
          <h3 class="mb-1.5 text-base font-bold">${esc(title)}</h3>
          <p class="text-[13px] leading-relaxed text-[#6B7280]">${esc(blurb)}</p>
        </a>`).join(''));

      // Stock strip — real gallery rows, so it is populated (and never a placeholder tile).
      fill('dashStock', d.stock.length
        ? d.stock.map((s) => `
            <a class="block overflow-hidden rounded-xl border border-[#E5E7EB] dark:border-[#2a2a40]" href="${esc(s.media_type === 'video' ? 'studio.html' : s.thumbnail)}" target="_blank" rel="noopener">
              <img class="h-24 w-full object-cover" src="${esc(s.thumbnail)}" alt="${esc(s.category || 'Stock media')}" loading="lazy" />
            </a>`).join('')
        : `<p class="text-sm text-[#6B7280]">No stock media available yet.</p>`);

      fill('dashProjects', d.recent_projects.length
        ? d.recent_projects.map((p) => `
            <article class="rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-[0_4px_20px_rgba(0,0,0,0.08)] dark:border-[#2a2a40] dark:bg-[#1a1a2e]">
              <div class="mb-3 flex h-24 items-center justify-center rounded-xl bg-[#6C63FF]/10">
                <i class="fas fa-play text-2xl text-[#6C63FF]"></i>
              </div>
              <h4 class="text-base font-bold">${esc(p.title)}</h4>
              <p class="mt-1 text-[13px] text-[#6B7280]">${esc(p.when || 'Recently')}</p>
              <div class="mt-3">${statusBadge(p.status)}</div>
            </article>`).join('')
        : `<p class="text-sm text-[#6B7280]">No projects yet. 
             <a class="font-semibold text-[#6C63FF] underline" href="create-video.html">Create your first one</a>.</p>`);

      // Token packages: prices come from the API, which mirrors the pricing page.
      fill('dashPackages', d.token_packages.map((p) => {
        const per = p.tokens ? (p.price / p.tokens).toFixed(3) : '0';
        return `<article class="relative rounded-2xl border ${p.popular ? 'border-[#6C63FF]' : 'border-[#E5E7EB] dark:border-[#2a2a40]'} bg-white p-5 text-center shadow-[0_4px_20px_rgba(0,0,0,0.08)] dark:bg-[#1a1a2e]">
          ${p.popular ? '<div class="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-[#6C63FF] px-3 py-1 text-[11px] font-bold uppercase text-white">Best value</div>' : ''}
          <p class="text-2xl font-black">${esc(p.tokens)}${p.bonus ? ` <span class="text-sm font-bold text-[#10B981]">+${esc(p.bonus)}%</span>` : ''}</p>
          <p class="mt-1 text-xl font-extrabold text-[#6C63FF]">$${esc(p.price)}</p>
          <p class="mt-0.5 text-xs text-[#6B7280]">$${per} / token</p>
          <a class="mt-4 inline-block rounded-[10px] ${p.popular ? 'bg-[#6C63FF] text-white hover:bg-[#5A52D5]' : 'border-2 border-[#6C63FF] text-[#6C63FF] hover:bg-[#6C63FF] hover:text-white'} px-5 py-2.5 text-sm font-semibold no-underline" href="pricing-dashboard.html">${p.popular ? 'Buy now' : 'Buy'}</a>
        </article>`;
      }).join(''));

      fill('dashActivity', d.recent_activity.length
        ? d.recent_activity.map((a) => `
            <div class="flex items-center gap-3 border-b border-[#F3F4F6] py-3 last:border-0 dark:border-[#2a2a40]">
              <div class="flex h-9 w-9 flex-none items-center justify-center rounded-lg bg-[#6C63FF]/10">
                <i class="fas fa-video text-[#6C63FF]"></i>
              </div>
              <div class="min-w-0 flex-1">
                <p class="truncate text-sm font-semibold">${esc(a.title)}</p>
                <span class="text-xs text-[#6B7280]">${esc(a.when || '')}</span>
              </div>
              <span class="text-xs font-semibold text-[#6B7280]">${a.tokens_spent ? '-' + esc(a.tokens_spent) + ' tokens' : esc(a.status || '')}</span>
            </div>`).join('')
        : `<p class="py-6 text-center text-sm text-[#6B7280]">No activity yet — your generations and uploads will appear here.</p>`);

      const notes = [d.notes.engagement, d.notes.store].filter(Boolean);
      fill('dashNotes', notes.length
        ? notes.map((n) => `<p class="text-sm text-[#6B7280]">• ${esc(n)}</p>`).join('')
        : '');

      // Connected platforms. A platform with no sync yet shows "Not synced yet" rather
      // than a 0 that reads like a real follower count of zero.
      fill('platformList', d.platforms.length
        ? d.platforms.map((p) => `<li class="flex items-center justify-between gap-3 border-b border-[#F3F4F6] py-2.5 last:border-0 dark:border-[#2a2a40]">
            <span class="font-semibold">${esc(p.platform)}</span>
            <span class="text-right text-[13px] text-[#6B7280]">${p.followers == null
              ? num(null)
              : esc(p.followers) + ' followers'}</span>
          </li>`).join('')
        : `<li class="py-3 text-[#6B7280]">No accounts connected yet. Add one in
             <a class="font-semibold text-[#6C63FF] underline" href="growth-tools.html">Growth Tools</a>.</li>`);

      // Secondary counts shown as a small strip on the studio card.
      fill('dashContent', [
        statCard('Items created', esc(x.items)),
        statCard('Published', esc(x.published)),
        statCard('Repurposed', esc(x.repurposed)),
        statCard('Scheduled', esc(x.scheduled)),
      ].join(''));
    },
  };

  window.creator = { dashboard, audience, analytics, profile, emailList, mediaKit, referral, esc, toast };
})();
