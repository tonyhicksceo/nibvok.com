// NIBVOK Store — populates the product grids from the live API.
// Companion to pages/pricing-dashboard.html. Prices come from the backend,
// never hardcoded, so the page can never advertise a price we do not charge.

const STORE_API = (window.NIBVOK_API_BASE || window.location.origin);

function money(n) {
    const v = Number(n) || 0;
    return v % 1 === 0 ? '$' + v.toFixed(0) : '$' + v.toFixed(2);
}

async function getJSON(path) {
    const res = await fetch(`${STORE_API}${path}`);
    if (!res.ok) throw new Error(`${path} -> HTTP ${res.status}`);
    return res.json();
}

/* ---------- Token packs ---------- */
function renderTokens(packs) {
    const grid = document.getElementById('tokenGrid');
    if (!grid) return;
    if (!packs.length) { grid.innerHTML = '<p class="loading-note">No token packs available.</p>'; return; }

    // Mark the best value by lowest cost per token among paid packs.
    const paid = packs.filter(p => Number(p.price) > 0);
    const bestId = paid.length
        ? paid.reduce((a, b) => (Number(b.cost_per_token) < Number(a.cost_per_token) ? b : a)).id
        : null;

    grid.innerHTML = packs.map(p => {
        const best = p.id === bestId;
        const total = (p.tokens || 0) + (p.bonus_tokens || 0);
        const rate = Number(p.cost_per_token) > 0
            ? `${money(p.cost_per_token)} per token` : 'Free';
        return `
        <div class="token-card${best ? ' best' : ''}">
            ${best ? '<div class="badge">⭐ Best value</div>' : ''}
            <div class="tok-amount">${total}</div>
            <div class="tok-unit">tokens</div>
            <div class="tok-price">${Number(p.price) === 0 ? 'Free' : money(p.price)}</div>
            ${p.bonus_tokens ? `<div class="tok-bonus">+${p.bonus_tokens} bonus</div>` : ''}
            <div class="tok-rate">${rate}</div>
            ${Number(p.price) === 0
                ? '<button class="btn-token" disabled>Included at signup</button>'
                : `<button class="btn-token" data-nibvok-product="${p.id}">Buy tokens</button>`}
        </div>`;
    }).join('');
}

/* ---------- Add-on modules ---------- */
function renderAddons(addons) {
    const grid = document.getElementById('addonGrid');
    if (!grid) return;
    if (!addons.length) { grid.innerHTML = '<p class="loading-note">No add-ons available.</p>'; return; }

    grid.innerHTML = addons.map(a => `
        <div class="addon-card">
            <div class="addon-name">${a.name || a.id}</div>
            <div class="addon-desc">${a.description || ''}</div>
            <div class="addon-price">${money(a.price)}<span>/mo</span></div>
        </div>`).join('');
}

/* ---------- Downloadable library ---------- */

// Product titles, descriptions and sample rows are SELLER-WRITTEN, so every one
// of them is escaped before it reaches the DOM. Without this a listing could
// inject script into the public storefront.
function esc(v) {
    if (v == null) return '';
    return String(v).replace(/[&<>"']/g, (c) => (
        { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
    ));
}

// The stored sample is a JSON array of flat rows (sometimes an object wrapping
// one). Render a couple of REAL rows so the shopper can see what they are
// buying. Nothing is invented: if the sample cannot be parsed, no preview is
// shown rather than a made-up one.
function sampleRows(sampleData, maxRows, maxFields) {
    let parsed;
    try { parsed = JSON.parse(sampleData || '[]'); } catch (_) { return []; }

    let rows = parsed;
    if (rows && !Array.isArray(rows) && typeof rows === 'object') {
        const firstArray = Object.values(rows).find((v) => Array.isArray(v));
        rows = firstArray || [];
    }
    if (!Array.isArray(rows)) return [];

    return rows
        .filter((r) => r && typeof r === 'object' && !Array.isArray(r))
        .slice(0, maxRows)
        .map((r) => Object.keys(r).slice(0, maxFields).map((k) => ({ k, v: r[k] })));
}

// Honest facts only, and only the ones that mean something.
function factLine(p) {
    const facts = [];
    const records = Number(p.records || p.data_size || 0);
    if (records > 0) facts.push(`${records} records`);
    const downloads = Number(p.downloads || 0);
    if (downloads > 0) facts.push(downloads === 1 ? '1 download' : `${downloads} downloads`);
    const rating = Number(p.rating || 0);
    if (rating > 0) facts.push(`${rating.toFixed(1)} rating`);
    return facts;
}

function renderLibrary(products) {
    const grid = document.getElementById('libraryGrid');
    if (!grid) return;
    if (!products.length) {
        grid.innerHTML = '<p class="loading-note">New AI products are added regularly — check back soon.</p>';
        return;
    }
    grid.innerHTML = products.map(p => {
        const owned = p.owned || p.download_url;
        const facts = factLine(p);
        const rows = sampleRows(p.sample_data, 2, 4);
        const preview = rows.map((row) => `
                <div class="lib-sample-row">${row.map((cell) =>
                    `<span class="lib-sample-cell"><b>${esc(cell.k)}</b>${esc(cell.v)}</span>`).join('')}</div>`).join('');
        return `
        <div class="library-card" tabindex="0" aria-label="${esc(p.title || 'Untitled')} — hover or focus for details">
            <div class="lib-cat">${esc((p.category || 'ai').toString().toUpperCase())}</div>
            <div class="lib-title">${esc(p.title || 'Untitled')}</div>
            <div class="lib-desc">${esc(p.description || '')}</div>

            <div class="lib-more">
                <div class="lib-more-h">What you get</div>
                ${facts.length ? `<div class="lib-facts">${facts.map((f) => `<span>${esc(f)}</span>`).join('')}</div>` : ''}
                ${preview ? `<div class="lib-more-h">Sample rows from the file</div>
                <div class="lib-sample">${preview}</div>` : ''}
            </div>

            <div class="lib-meta">
                <div class="lib-price">${money(p.price)}</div>
                ${owned
                    ? `<a class="btn-download" href="${esc(p.download_url)}"><i class="fas fa-download"></i> Download</a>`
                    : `<button class="btn-download" data-lib-buy="${esc(p.id)}">Buy now</button>`}
            </div>
        </div>`;
    }).join('');
}

/* ---------- Buy a library product ---------- */
async function buyLibraryProduct(productId, btn) {
    const token = localStorage.getItem('nibvok_token') || '';
    if (!token) {
        window.location.href = '/login.html';
        return;
    }
    btn.disabled = true;
    const label = btn.textContent;
    btn.textContent = 'Processing…';
    try {
        // The session token identifies the buyer — the server binds the purchase to
        // this session's own user, so no user_id parameter is needed (or trusted).
        const res = await fetch(`${STORE_API}/api/data-marketplace/purchase/${productId}`, {
            method: 'POST',
            headers: { 'Authorization': 'Bearer ' + token, 'Content-Type': 'application/json' },
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.detail || data.error || `HTTP ${res.status}`);
        // Straight to the file — the download token is persistent, so it works any day.
        window.location.href = data.download_url || `${STORE_API}/api/marketplace/download/${data.download_token}`;
    } catch (err) {
        alert('Could not complete purchase: ' + err.message);
        btn.disabled = false;
        btn.textContent = label;
    }
}

/* ---------- Boot ---------- */
document.addEventListener('DOMContentLoaded', async () => {
    document.addEventListener('click', (e) => {
        const b = e.target.closest('[data-lib-buy]');
        if (b) { e.preventDefault(); buyLibraryProduct(b.getAttribute('data-lib-buy'), b); return; }

        // Touch devices have no hover, so the detail would be unreachable there.
        // Tapping the card (never a button/link) toggles it open instead, and the
        // same class drives the CSS the hover state uses.
        const card = e.target.closest('.library-card');
        if (card && !e.target.closest('a, button')) {
            const open = card.classList.toggle('is-expanded');
            card.setAttribute('aria-expanded', open ? 'true' : 'false');
        }
    });

    const results = await Promise.allSettled([
        getJSON('/api/pricing/tokens'),
        getJSON('/api/pricing/add-ons'),
        getJSON('/api/data-marketplace/products?limit=24'),
    ]);

    if (results[0].status === 'fulfilled') renderTokens(results[0].value || []);
    else console.error('tokens failed:', results[0].reason);

    if (results[1].status === 'fulfilled') renderAddons(results[1].value || []);
    else console.error('add-ons failed:', results[1].reason);

    if (results[2].status === 'fulfilled') renderLibrary(results[2].value.products || []);
    else console.error('library failed:', results[2].reason);

    // Keep the currently-signed-in identity available to the checkout helper.
    try {
        const token = localStorage.getItem('nibvok_token');
        if (token) {
            const me = await fetch(`${STORE_API}/api/auth/me`, { headers: { 'Authorization': 'Bearer ' + token } });
            if (me.ok) { const u = await me.json(); window.NIBVOK_EMAIL = u.email; window.NIBVOK_USER_ID = u.id; }
        }
    } catch (e) { /* not signed in — fine */ }
});
