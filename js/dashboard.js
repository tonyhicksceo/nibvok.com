/**
 * NIBVOK Growth Dashboard
 * Loads the authenticated user's plan/tokens from /api/auth/me.
 */
(function () {
  const API_BASE = window.NIBVOK_API_BASE || window.location.origin;

  function token() {
    return localStorage.getItem('nibvok_token') || '';
  }

  async function loadUser() {
    const t = token();
    if (!t) {
      window.location.href = '../login.html';
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/api/auth/me`, {
        headers: { Authorization: `Bearer ${t}` },
      });
      if (!res.ok) {
        if (res.status === 401) {
          localStorage.removeItem('nibvok_token');
          window.location.href = '../login.html';
          return;
        }
        throw new Error('Failed to load user');
      }
      const user = await res.json();
      render(user);
    } catch (err) {
      console.error('Dashboard load error:', err);
    }
  }

  function render(user) {
    const plan = (user.plan || 'growth').toUpperCase();
    const tokens = user.tokens != null ? user.tokens : 200;
    const firstName = user.first_name || user.name || 'Creator';
    const email = user.email || '—';

    const set = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };

    set('userName', firstName);
    set('tokenCount', tokens);
    set('planName', plan);
    set('statPlan', plan);
    set('statTokens', tokens);
    set('statEmail', email);
  }

  document.addEventListener('DOMContentLoaded', function () {
    loadUser();
    document.getElementById('logoutBtn')?.addEventListener('click', function (e) {
      e.preventDefault();
      localStorage.removeItem('nibvok_token');
      window.location.href = '../login.html';
    });
  });
})();
