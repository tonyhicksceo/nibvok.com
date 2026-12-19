// NIBVOK — License Finder (frontend).
// Companion to pages/license-finder.html.
//
// The ZIP -> state mapping, the state table and the category checklists all live
// on the server (app/routes/public_license_finder.py) so there is exactly one
// source of truth. This file collects input and renders the answer.
//
// Three behaviours worth keeping:
//
//   1. The category picker is filled from GET /api/public/license-finder/categories,
//      so the UI can never drift from the categories the endpoint accepts.
//
//   2. A ZIP we cannot map comes back as 200 with mapped:false — NOT an error. The
//      server deliberately refuses to guess a state, so it renders in its own
//      honest "could not map" panel, never as a red error box.
//
//   3. The disclaimer text is pulled from the API payload where available, so the
//      page and the endpoint cannot drift apart.

const LIC_API = (window.NIBVOK_API_BASE || window.location.origin);
const ENDPOINT = `${LIC_API}/api/public/license-finder`;
const CATEGORIES_ENDPOINT = `${LIC_API}/api/public/license-finder/categories`;

const findBtn = document.getElementById('findBtn');
const errorBox = document.getElementById('toolError');
const result = document.getElementById('result');
const zipInput = document.getElementById('zipInput');
const categorySelect = document.getElementById('categorySelect');
const coverageHint = document.getElementById('coverageHint');
const disclaimerText = document.getElementById('disclaimerText');

/* ---------- helpers ---------- */

function esc(text) {
    const div = document.createElement('div');
    div.textContent = text == null ? '' : String(text);
    return div.innerHTML;
}

function showError(msg) {
    errorBox.textContent = msg;
    errorBox.style.display = 'block';
}

function clearError() {
    errorBox.textContent = '';
    errorBox.style.display = 'none';
}

// The category picker order the server declares. Used only if the live call fails.
const FALLBACK_CATEGORY_ORDER = [
    'general', 'food', 'contractor', 'retail', 'home_based',
    'professional_services', 'health_beauty', 'childcare', 'transportation', 'online',
];

function prettyLabel(key) {
    return String(key).replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase());
}

function fillCategories(categories, defaultKey) {
    if (!Array.isArray(categories) || categories.length === 0) {
        categories = FALLBACK_CATEGORY_ORDER;
    }
    categorySelect.innerHTML = categories.map((c) => {
        const key = (c && c.key) || c;
        const label = (c && c.label) || prettyLabel(key);
        return `<option value="${esc(key)}">${esc(label)}</option>`;
    }).join('');
    if (defaultKey) categorySelect.value = defaultKey;
}

async function loadCategories() {
    try {
        const res = await fetch(CATEGORIES_ENDPOINT);
        if (!res.ok) throw new Error('bad status');
        const data = await res.json();
        fillCategories(data.categories, data.default);
        if (disclaimerText && data.disclaimer) disclaimerText.textContent = data.disclaimer;
    } catch (err) {
        // Non-fatal: the picker still works from the fallback order.
        fillCategories(FALLBACK_CATEGORY_ORDER, 'general');
    }
}

/* ---------- render ---------- */

function layerChip(layer) {
    if (!layer) return '';
    const cls = String(layer).toLowerCase();
    return `<span class="ox-layer ${esc(cls)}">${esc(layer)}</span>`;
}

function renderChecklist(items) {
    if (!Array.isArray(items) || items.length === 0) return '';
    const lis = items.map((item) => {
        const req = (item && item.requirement) || item;
        const detail = item && item.detail;
        return `<li>
            <i class="fas fa-check"></i>
            <span>
                <span class="req">${esc(req)}${layerChip(item && item.layer)}</span>
                ${detail ? `<span class="det">${esc(detail)}</span>` : ''}
            </span>
        </li>`;
    }).join('');
    return `<h3 class="ox-subhead">What's typically required</h3>
        <ul class="ox-checklist">${lis}</ul>`;
}

function renderWatchFor(watch) {
    if (!Array.isArray(watch) || watch.length === 0) return '';
    const lis = watch.map((w) => `<li><i class="fas fa-triangle-exclamation"></i><span>${esc(w)}</span></li>`).join('');
    return `<h3 class="ox-subhead">Watch out for</h3>
        <ul class="ox-watch">${lis}</ul>`;
}

function renderLayers(layers) {
    if (!Array.isArray(layers) || layers.length === 0) return '';
    const lis = layers.map((l) => `<li>${esc(l)}</li>`).join('');
    return `<h3 class="ox-subhead">The layers that apply</h3>
        <ul class="ox-layers">${lis}</ul>`;
}

function renderLimits(measured, notMeasured) {
    const m = Array.isArray(measured) ? measured : [];
    const n = Array.isArray(notMeasured) ? notMeasured : [];
    if (m.length === 0 && n.length === 0) return '';
    const mList = m.map((x) => `<li>${esc(x)}</li>`).join('');
    const nList = n.map((x) => `<li>${esc(x)}</li>`).join('');
    return `
        <details style="margin-top:20px;">
            <summary style="cursor:pointer;font-weight:600;font-size:14px;">
                What this tool checked, and what it did not
            </summary>
            ${m.length ? `<h3 class="ox-subhead">Checked</h3><ul class="ox-layers">${mList}</ul>` : ''}
            ${n.length ? `<h3 class="ox-subhead">Not checked</h3><ul class="ox-layers">${nList}</ul>` : ''}
        </details>`;
}

function renderCategoryBlock(data) {
    const cat = data.category || {};
    return `
        ${cat.label ? `<h3 class="ox-subhead">${esc(cat.label)}</h3>` : ''}
        ${cat.summary ? `<p style="color:var(--nv-body);line-height:1.55;font-size:15px;margin:0;">${esc(cat.summary)}</p>` : ''}
        ${renderChecklist(cat.typical_requirements)}
        ${renderWatchFor(cat.watch_for)}`;
}

function renderUnmapped(data) {
    result.innerHTML = `
        <div class="ox-unmapped">
            <h3><i class="fas fa-circle-question"></i> We couldn't map that ZIP</h3>
            <p>ZIP code <strong>${esc(data.zip5 || '')}</strong> is valid, but it is not in the
               ZIP-prefix table this tool ships with — so we are not returning a state.</p>
            <p>${esc(data.reason || '')}</p>
            ${data.next_step ? `<p>${esc(data.next_step)}</p>` : ''}
        </div>
        ${renderLayers(data.layers)}
        ${renderCategoryBlock(data)}
        ${renderLimits(data.measured, data.not_measured)}`;
}

function renderMapped(data) {
    const portal = data.portal || {};
    const portalBlock = portal.url ? `
        <div class="ox-portal">
            <span class="flag">${esc(data.state || '')}</span>
            <span class="who">
                <strong>${esc(data.state_name || '')}</strong>
                <span>${esc(portal.name || 'State licensing portal')}</span>
            </span>
            <a class="go btn-primary" href="${esc(portal.url)}" target="_blank" rel="noopener noreferrer">
                <i class="fas fa-arrow-up-right-from-square"></i> Open official portal
            </a>
        </div>` : '';

    result.innerHTML = `
        <div class="ox-card">
            <p style="color:var(--nv-body);line-height:1.55;font-size:15px;margin:0;">
                ZIP <strong>${esc(data.zip5 || '')}</strong> maps to
                <strong>${esc(data.state_name || '')}</strong>. Start with your state's own source.
            </p>
            ${portalBlock ? `<div style="margin-top:16px;">${portalBlock}</div>` : ''}
            ${portal.notes ? `<p style="font-size:13.5px;color:var(--nv-body);line-height:1.55;margin:12px 0 0;">${esc(portal.notes)}</p>` : ''}
            ${renderLayers(data.layers)}
            ${renderCategoryBlock(data)}
            ${renderLimits(data.measured, data.not_measured)}
        </div>`;

    if (disclaimerText && data.disclaimer) disclaimerText.textContent = data.disclaimer;
}

/* ---------- submit ---------- */

async function findLicenses() {
    clearError();

    const zip = (zipInput.value || '').trim();
    if (!zip) {
        showError('Please enter a 5-digit US ZIP code and try again.');
        return;
    }

    const body = { zip: zip };
    if (categorySelect.value) body.category = categorySelect.value;

    findBtn.disabled = true;
    const original = findBtn.innerHTML;
    findBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Looking up…';

    try {
        const res = await fetch(ENDPOINT, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
            // The server sends ONE generic refusal for every unusable input.
            showError(data.detail || 'That ZIP code or category could not be used.');
            return;
        }
        if (data.mapped) {
            renderMapped(data);
        } else {
            renderUnmapped(data);
        }
        result.style.display = 'block';
        result.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } catch (err) {
        showError('Could not reach the License Finder. Please try again in a moment.');
    } finally {
        findBtn.disabled = false;
        findBtn.innerHTML = original;
    }
}

/* ---------- wiring ---------- */

if (findBtn) findBtn.addEventListener('click', findLicenses);

if (zipInput) {
    zipInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            findLicenses();
        }
    });
}

if (coverageHint) {
    // Says plainly that the table is partial — the honest framing, up front.
    coverageHint.textContent = '50 states + DC · no territories or military ZIPs';
}

loadCategories();
