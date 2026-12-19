/**
 * NIBVOK — the pack-credit shelf ("Your picks").
 *
 * WHY: a subscriber earns ONE pack credit for every paid billing period, but
 * until now there was no screen to spend one on. Credits accrued with nothing
 * to do. This is that screen.
 *
 * IDENTITY: the session token the app already stores (`nibvok_token`) is sent as
 * `Authorization: Bearer <token>`. The route reads the account from that token,
 * so the browser never names whose credits to spend.
 *
 * DATA HONESTY: the balance and the picks come straight from GET /api/store/shelf.
 * When a redeem fails the API's own reason is shown and the shelf is re-read, so
 * the count on screen is never a guess.
 */
(function () {
  const API_BASE = window.NIBVOK_API_BASE || window.location.origin;
  const SHELF = '/api/store/shelf';
  const REDEEM = '/api/store/shelf/redeem';

  const token = () => localStorage.getItem('nibvok_token') || '';

  function esc(v) {
    if (v == null) return '';
    return String(v).replace(/[&<>"']/g, (c) => (
      { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
    ));
  }

  function money(cents, currency) {
    if (cents == null) return '';
    const sym = currency === 'USD' ? '$' : '';
    return sym + (cents / 100).toFixed(2);
  }

  function toast(msg, kind = 'info') {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.className =
      'fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-xl px-5 py-3 text-sm font-semibold text-white shadow-lg ' +
      (kind === 'error' ? 'bg-[#EF4444]' : 'bg-[#10B981]');
    el.classList.remove('hidden');
    setTimeout(() => el.classList.add('hidden'), 3600);
  }

  async function api(path, opts) {
    const t = token();
    if (!t) {
      window.location.href = '../login.html';
      throw new Error('Please sign in.');
    }
    const res = await fetch(`${API_BASE}${path}`, Object.assign(
      { headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${t}` } }, opts
    ));
    if (res.status === 401) {
      localStorage.removeItem('nibvok_token');
      window.location.href = '../login.html';
      throw new Error('Your session expired.');
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const detail = data && data.detail;
      const msg = (detail && (detail.message || detail)) || data.error || 'Request failed';
      throw new Error(typeof msg === 'string' ? msg : 'Request failed');
    }
    return data;
  }

  let state = { credits: 0, picks: [], busy: false };

  function renderBalance() {
    const el = document.getElementById('balance');
    const n = state.credits;
    el.textContent = n;
    document.getElementById('balanceWord').textContent = n === 1 ? 'credit to spend' : 'credits to spend';
    const hint = document.getElementById('balanceHint');
    if (n > 0) {
      hint.textContent = 'Pick any pack below. One credit buys one pack.';
    } else {
      hint.textContent = 'You earn one credit for every paid billing period. Spend none and they carry over.';
    }
  }

  function renderPicks() {
    const host = document.getElementById('picks');
    if (!state.picks.length) {
      host.innerHTML =
        '<p class="col-span-full rounded-2xl border border-[#E5E7EB] bg-white p-6 text-sm text-[#6B7280] dark:border-[#2a2a40] dark:bg-[#1a1a2e]">' +
        'No packs are available to pick right now — you may already own everything on the shelf.</p>';
      return;
    }
    const canRedeem = state.credits > 0 && !state.busy;
    host.innerHTML = state.picks.map((p) => `
      <article class="flex flex-col rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-[0_4px_20px_rgba(0,0,0,0.06)] dark:border-[#2a2a40] dark:bg-[#1a1a2e]">
        <div class="mb-2 flex items-start justify-between gap-3">
          <h3 class="text-base font-bold leading-snug">${esc(p.title || p.sku)}</h3>
          <span class="rounded-full bg-[#F0EFFF] px-2.5 py-1 text-xs font-semibold text-[#6C63FF] dark:bg-[#0A1650]">${esc(p.category)}</span>
        </div>
        <p class="mb-3 flex-1 text-sm text-[#6B7280]">${esc(p.desc || '')}</p>
        <div class="mb-4 flex items-center justify-between text-sm">
          <span class="font-mono text-xs text-[#9CA3AF]">${esc(p.sku)}</span>
          <span class="font-semibold">${esc(money(p.price_cents, p.currency))}</span>
        </div>
        <button
          type="button"
          data-sku="${esc(p.sku)}"
          ${canRedeem ? '' : 'disabled'}
          class="redeem rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition ${
            canRedeem
              ? 'bg-[#6C63FF] hover:bg-[#5257E5]'
              : 'cursor-not-allowed bg-[#C7C9D9] dark:bg-[#2a2a40]'
          }">
          ${state.credits > 0 ? 'Spend 1 credit on this pack' : 'No credits to spend'}
        </button>
      </article>`).join('');
  }

  async function redeem(sku) {
    if (state.busy) return;               // in-flight guard; the API is the real gate
    state.busy = true;
    renderPicks();
    try {
      const result = await api(REDEEM, {
        method: 'POST',
        body: JSON.stringify({ sku }),
      });
      toast('Unlocked: ' + (result.title || result.sku), 'info');
      if (result.download_path) {
        window.location.href = result.download_path;
        return;
      }
    } catch (err) {
      toast(err.message || 'Could not redeem', 'error');
    } finally {
      state.busy = false;
      await load();                        // always re-read: never show a stale count
    }
  }

  async function load() {
    const data = await api(SHELF);
    state.credits = data.credits || 0;
    state.picks = data.picks || [];
    renderBalance();
    renderPicks();
  }

  document.addEventListener('DOMContentLoaded', function () {
    const logout = document.getElementById('logoutBtn');
    if (logout) {
      logout.addEventListener('click', function (e) {
        e.preventDefault();
        localStorage.removeItem('nibvok_token');
        window.location.href = '../login.html';
      });
    }
    document.getElementById('picks').addEventListener('click', function (e) {
      const btn = e.target.closest('button.redeem');
      if (btn && !btn.disabled) redeem(btn.getAttribute('data-sku'));
    });
    load().catch((err) => {
      toast(err.message || 'Could not load your shelf', 'error');
      const host = document.getElementById('picks');
      if (host) host.innerHTML = '';
    });
  });
})();
