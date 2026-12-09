/**
 * NIBVOK — Plugins & Connectors page.
 *
 * WHAT: renders the catalogue from GET /api/plugins (the server's ONE source of truth,
 * `app.services.plugin_registry`) and drives the self-serve provider connect flow.
 * Every "How to plug in" step, the top guide and the developer note come from the API
 * payload, so the page can never disagree with the registry.
 *
 * IDENTITY: the session token the app already stores (`nibvok_token`) is sent as
 * `Authorization: Bearer <token>`. The route reads the account from that token, so the
 * browser never names whose connection it is touching.
 *
 * HONESTY (R-1/R-18): "not connected" is shown until the API says otherwise. A connect
 * response echoes only `connected` + a masked `hint`; the credential value is never
 * returned and this page never fabricates one. Cost is shown exactly as the registry
 * carries it — never a price we did not receive. An OAuth row we cannot complete is
 * shown as "not configured", not as a dead button.
 */
(function () {
  const API_BASE = window.NIBVOK_API_BASE || window.location.origin;
  const API = API_BASE + '/api/plugins';
  const CHAT = 'nibvok-chat.html';

  const token = () => { try { return localStorage.getItem('nibvok_token') || ''; } catch (e) { return ''; } };

  function esc(v) {
    if (v == null) return '';
    return String(v).replace(/[&<>"']/g, (c) => (
      { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
    ));
  }

  async function api(path, opts) {
    const t = token();
    const headers = Object.assign({ 'Content-Type': 'application/json' }, (opts && opts.headers) || {});
    if (t) headers['Authorization'] = 'Bearer ' + t;
    const res = await fetch(API + path, Object.assign({}, opts, { headers }));
    let data = {};
    try { data = await res.json(); } catch (e) { data = {}; }
    if (!res.ok) {
      const detail = data && (data.detail || data.message || data.error);
      const msg = typeof detail === 'string' ? detail : (detail && detail.message) || ('HTTP ' + res.status);
      const err = new Error(msg);
      err.status = res.status;
      throw err;
    }
    return data;
  }

  // ---- shared bits --------------------------------------------------------
  function stepsBlock(steps) {
    if (!steps || !steps.length) return '';
    return '<div class="plug"><b>How to plug in</b><ol>' +
      steps.map((s) => '<li>' + esc(s) + '</li>').join('') + '</ol></div>';
  }

  function costChip(p) {
    if (p.cost === 'tokens') {
      return '<span class="chip tokens">Tokens · ' + esc(p.price || '[TBC — Tally]') + '</span>';
    }
    return '<span class="chip free">Free</span>';
  }

  // ---- catalogue ----------------------------------------------------------
  function pluginCard(p) {
    const prov = p.provider ? '<span class="chip prov">Needs ' + esc(p.provider) + '</span>' : '';
    const note = p.note ? '<p class="note">' + esc(p.note) + '</p>' : '';
    return (
      '<div class="card">' +
        '<h3>' + esc(p.name) + '</h3>' +
        '<p class="what">' + esc(p.what) + '</p>' +
        note +
        stepsBlock(p.how_to) +
        '<div class="row actions">' + costChip(p) + prov +
          '<a class="btn small ghost" href="' + CHAT + '">Use in chat →</a>' +
        '</div>' +
      '</div>'
    );
  }

  function renderCatalogue(data) {
    const host = document.getElementById('catalogue');
    const byGroup = {};
    (data.plugins || []).forEach((p) => { (byGroup[p.group] = byGroup[p.group] || []).push(p); });
    const order = data.groups || Object.keys(byGroup);
    let html = '';
    order.forEach((g) => {
      const rows = byGroup[g];
      if (!rows || !rows.length) return;
      html += '<section><h2>' + esc(g) + ' · ' + rows.length + '</h2><div class="grid">';
      html += rows.map(pluginCard).join('');
      html += '</div></section>';
    });
    host.innerHTML = html || '<p class="muted">No plugins in the catalogue.</p>';
  }

  // ---- providers ----------------------------------------------------------
  function providerCard(p) {
    const signup = p.signup_url
      ? '<a class="btn small ghost" href="' + esc(p.signup_url) + '" target="_blank" rel="noopener">Sign up ↗</a>'
      : '';
    const docs = p.docs_url
      ? '<a class="btn small ghost" href="' + esc(p.docs_url) + '" target="_blank" rel="noopener">Docs ↗</a>'
      : '';
    const state = p.connected
      ? '<span class="chip ok">Connected' + (p.hint ? ' · ' + esc(p.hint) : '') + '</span>'
      : '<span class="chip off">Not connected</span>';
    // OAuth rows cannot self-serve a pasted secret: our app credentials are set up
    // separately, so the row is honestly "not configured" instead of a dead button.
    const oauthPending = p.connect_available === false;
    const action = p.connected
      ? '<button class="btn small" data-disconnect="' + esc(p.id) + '">Disconnect</button>'
      : (oauthPending
          ? '<span class="chip off">OAuth — not configured yet</span>'
          : '<button class="btn small" data-connect="' + esc(p.id) + '">Connect</button>');
    const label = p.auth === 'imap' ? 'Paste app password' : 'Paste API key';
    const note = p.note ? '<p class="note">' + esc(p.note) + '</p>' : '';
    const box = oauthPending ? '' : (
        '<div class="conn-box" id="box-' + esc(p.id) + '">' +
          '<input type="password" id="in-' + esc(p.id) + '" placeholder="' + esc(label) + '" autocomplete="off" />' +
          '<div class="row"><button class="btn small" data-save="' + esc(p.id) + '">Save (encrypted)</button>' +
            '<button class="btn small ghost" data-cancel="' + esc(p.id) + '">Cancel</button></div>' +
          '<div class="err" id="err-' + esc(p.id) + '"></div>' +
        '</div>');
    return (
      '<div class="card" id="prov-' + esc(p.id) + '">' +
        '<h3>' + esc(p.name) + '<span class="chip" style="margin-left:8px">' + esc(p.auth) + '</span></h3>' +
        note +
        stepsBlock(p.how_to) +
        '<div class="row">' + state +
          '<span class="muted">Connect: free (we pay nothing)</span>' +
        '</div>' +
        '<div class="row actions">' + signup + docs + action + '</div>' +
        box +
      '</div>'
    );
  }

  function renderProviders(data) {
    const host = document.getElementById('providers');
    host.innerHTML = (data.providers || []).map(providerCard).join('') ||
      '<p class="muted">No providers in the catalogue.</p>';
  }

  // ---- guide + developer note (from the API, so they cannot drift) --------
  function renderGuide(data) {
    if (!data.guide || !data.guide.length) return;
    const host = document.getElementById('guide');
    if (!host) return;
    host.querySelector('ol').innerHTML = data.guide.map((s) => '<li>' + esc(s) + '</li>').join('');
  }

  function renderDevNote(data) {
    if (!data.developer_note) return;
    const host = document.getElementById('devnote');
    if (host) host.innerHTML = '<b>Build your own plugin.</b> ' + esc(data.developer_note);
  }

  function setStatus(text, kind) {
    const el = document.getElementById('status');
    el.textContent = text;
    el.style.borderColor = kind === 'error' ? '#f3c2c2' : '';
  }

  // ---- data ---------------------------------------------------------------
  async function load() {
    try {
      const data = await api('');
      renderCatalogue(data);
      renderProviders(data);
      renderGuide(data);
      renderDevNote(data);
      const c = (data.connections && data.connections.count) || 0;
      const of = (data.connections && data.connections.of) || 0;
      setStatus('Catalogue loaded — ' + (data.counts.plugins || 0) + ' plugins, ' +
                (data.counts.providers || 0) + ' providers. You have ' + c + ' of ' + of + ' connected.');
      return data;
    } catch (err) {
      if (err.status === 401) {
        setStatus('Sign in to see which providers are connected. Showing the catalogue is ' +
                  'account-scoped — connect a provider after you log in.');
      } else {
        setStatus('Could not load the catalogue: ' + err.message, 'error');
      }
      throw err;
    }
  }

  // ---- actions ------------------------------------------------------------
  async function connect(providerId, credential) {
    const errEl = document.getElementById('err-' + providerId);
    if (errEl) errEl.textContent = '';
    try {
      const res = await api('/providers/' + encodeURIComponent(providerId) + '/connect',
                            { method: 'POST', body: JSON.stringify({ credential: credential }) });
      await load();
      setStatus('Connected ' + res.provider_id + ' (' + (res.hint || 'stored') +
                '). Stored encrypted — the value is never returned.');
    } catch (err) {
      if (errEl) errEl.textContent = err.message;
      else setStatus('Connect failed: ' + err.message, 'error');
    }
  }

  async function disconnect(providerId) {
    try {
      const res = await api('/providers/' + encodeURIComponent(providerId) + '/disconnect',
                            { method: 'POST', body: '{}' });
      await load();
      setStatus(res.removed ? ('Disconnected ' + res.provider_id + '.') :
                             ('Nothing was connected for ' + res.provider_id + '.'));
    } catch (err) {
      setStatus('Disconnect failed: ' + err.message, 'error');
    }
  }

  document.addEventListener('click', function (ev) {
    const t = ev.target;
    if (!t || !t.dataset) return;
    if (t.dataset.connect) {
      const box = document.getElementById('box-' + t.dataset.connect);
      if (box) box.classList.add('open');
      const input = document.getElementById('in-' + t.dataset.connect);
      if (input) input.focus();
    } else if (t.dataset.cancel) {
      const box = document.getElementById('box-' + t.dataset.cancel);
      if (box) box.classList.remove('open');
    } else if (t.dataset.save) {
      const id = t.dataset.save;
      const input = document.getElementById('in-' + id);
      const val = input ? input.value : '';
      if (!val) {
        const errEl = document.getElementById('err-' + id);
        if (errEl) errEl.textContent = 'Paste the key/password first.';
        return;
      }
      connect(id, val);
    } else if (t.dataset.disconnect) {
      disconnect(t.dataset.disconnect);
    }
  });

  document.addEventListener('DOMContentLoaded', function () { load().catch(function () {}); });
})();
