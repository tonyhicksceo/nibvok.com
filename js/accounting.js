/**
 * NIBVOK Accounting – GL / AP / AR
 * Reads and writes the accounting APIs.
 */
(function () {
  const API_BASE = window.NIBVOK_API_BASE || window.location.origin;

  function token() {
    return localStorage.getItem('nibvok_token') || '';
  }
  function headers() {
    return {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token()}`,
    };
  }
  async function api(path, opts) {
    const res = await fetch(`${API_BASE}${path}`, Object.assign({ headers: headers() }, opts));
    if (!res.ok) throw new Error('Request failed');
    return res.json();
  }

  function esc(v) {
    if (v == null) return '';
    return String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function notSignedIn() {
    const t = token();
    return !t;
  }
  function authMsg(cols) {
    return notSignedIn()
      ? `<tr><td colspan="${cols}" class="px-4 py-6 text-center text-[#6B7280]">Sign in to view your accounts.</td></tr>`
      : `<tr><td colspan="${cols}" class="px-4 py-6 text-center text-[#6B7280]">Could not load accounts.</td></tr>`;
  }

  async function loadGL() {
    try {
      const rows = await api('/api/accounting/gl/accounts');
      const tb = document.getElementById('glTable');
      if (!rows.length) {
        tb.innerHTML = '<tr><td colspan="4" class="px-4 py-6 text-center text-[#6B7280]">No accounts yet.</td></tr>';
        return;
      }
      tb.innerHTML = rows.map((r) => `
        <tr class="border-b border-[#E5E7EB] dark:border-[#2a2a40]">
          <td class="px-4 py-3">${esc(r.account_number)}</td>
          <td class="px-4 py-3 font-semibold">${esc(r.account_name)}</td>
          <td class="px-4 py-3">${esc(r.account_type)}</td>
          <td class="px-4 py-3">${esc(r.normal_balance)}</td>
        </tr>`).join('');
    } catch (e) {
      document.getElementById('glTable').innerHTML = authMsg(4);
    }
  }

  async function loadAP() {
    try {
      const rows = await api('/api/accounting/ap/vendors');
      const tb = document.getElementById('apTable');
      if (!rows.length) {
        tb.innerHTML = '<tr><td colspan="3" class="px-4 py-6 text-center text-[#6B7280]">No vendors yet.</td></tr>';
        return;
      }
      tb.innerHTML = rows.map((r) => `
        <tr class="border-b border-[#E5E7EB] dark:border-[#2a2a40]">
          <td class="px-4 py-3 font-semibold">${esc(r.name)}</td>
          <td class="px-4 py-3">${esc(r.email)}</td>
          <td class="px-4 py-3">${esc(r.payment_terms)}</td>
        </tr>`).join('');
    } catch (e) {
      document.getElementById('apTable').innerHTML = authMsg(3).replace('accounts', 'vendors');
    }
  }

  async function loadAR() {
    try {
      const rows = await api('/api/accounting/ar/customers');
      const tb = document.getElementById('arTable');
      if (!rows.length) {
        tb.innerHTML = '<tr><td colspan="3" class="px-4 py-6 text-center text-[#6B7280]">No customers yet.</td></tr>';
        return;
      }
      tb.innerHTML = rows.map((r) => `
        <tr class="border-b border-[#E5E7EB] dark:border-[#2a2a40]">
          <td class="px-4 py-3 font-semibold">${esc(r.name)}</td>
          <td class="px-4 py-3">${esc(r.email)}</td>
          <td class="px-4 py-3">${esc(r.phone)}</td>
        </tr>`).join('');
    } catch (e) {
      document.getElementById('arTable').innerHTML = authMsg(3).replace('accounts', 'customers');
    }
  }

  function switchTab(name) {
    document.querySelectorAll('.tab-panel').forEach((p) => p.classList.add('hidden'));
    document.getElementById('tab-' + name).classList.remove('hidden');
    document.querySelectorAll('.tab-btn').forEach((b) => {
      const active = b.dataset.tab === name;
      b.className = 'tab-btn rounded-[10px] px-5 py-2.5 text-sm font-semibold ' +
        (active ? 'bg-[#6C63FF] text-white' : 'bg-[#F0EFFF] text-[#6C63FF]');
    });
  }

  function promptAdd(title, fields) {
    const inputs = fields.map((f) => `<label class="block text-sm mb-1">${f.label}<input id="f_${f.key}" class="mt-1 w-full rounded-[10px] border border-[#E5E7EB] p-2.5 text-sm dark:border-[#2a2a40] dark:bg-[#12121c]" placeholder="${f.placeholder || ''}"></label>`).join('');
    const ok = window.confirm(title + '\n\n' + fields.map((f) => f.label + ':').join('\n'));
    if (!ok) return null;
    const out = {};
    fields.forEach((f) => {
      out[f.key] = document.getElementById('f_' + f.key) ? document.getElementById('f_' + f.key).value : '';
    });
    return out;
  }

  async function addAccount() {
    const name = window.prompt('Account name');
    if (!name) return;
    const type = window.prompt('Account type (asset, liability, equity, revenue, expense)') || 'asset';
    const number = window.prompt('Account number') || '';
    const normal = window.prompt('Normal balance (debit/credit)') || 'debit';
    try {
      await api('/api/accounting/gl/accounts', {
        method: 'POST',
        body: JSON.stringify({ account_name: name, account_type: type, account_number: number, normal_balance: normal, is_active: true }),
      });
      loadGL();
    } catch (e) { alert('Could not add account'); }
  }

  async function addVendor() {
    const name = window.prompt('Vendor name');
    if (!name) return;
    const email = window.prompt('Vendor email') || '';
    const terms = window.prompt('Payment terms') || '';
    try {
      await api('/api/accounting/ap/vendors', {
        method: 'POST',
        body: JSON.stringify({ name: name, email: email, payment_terms: terms }),
      });
      loadAP();
    } catch (e) { alert('Could not add vendor'); }
  }

  async function addCustomer() {
    const name = window.prompt('Customer name');
    if (!name) return;
    const email = window.prompt('Customer email') || '';
    const phone = window.prompt('Customer phone') || '';
    try {
      await api('/api/accounting/ar/customers', {
        method: 'POST',
        body: JSON.stringify({ name: name, email: email, phone: phone }),
      });
      loadAR();
    } catch (e) { alert('Could not add customer'); }
  }

  window.accounting = { addAccount: addAccount, addVendor: addVendor, addCustomer: addCustomer };

  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('.tab-btn').forEach((b) => b.addEventListener('click', function () { switchTab(b.dataset.tab); }));
    document.getElementById('logoutBtn')?.addEventListener('click', function (e) {
      e.preventDefault();
      localStorage.removeItem('nibvok_token');
      window.location.href = '../login.html';
    });
    loadGL();
    loadAP();
    loadAR();
  });
})();
