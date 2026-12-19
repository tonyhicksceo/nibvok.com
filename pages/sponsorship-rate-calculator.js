// NIBVOK — Sponsorship Rate Calculator (frontend).
// Companion to pages/sponsorship-rate-calculator.html.
//
// The band, the multipliers and — importantly — the disclaimer and the
// assumptions list all come from the server (app/routes/public_calculators.py).
// The page deliberately does NOT hold its own copy of the disclaimer: one copy
// means the wording shown to a visitor cannot drift from the wording the test
// suite asserts is present.

const CALC_API = (window.NIBVOK_API_BASE || window.location.origin);
const ENDPOINT = `${CALC_API}/api/public/sponsorship-rate`;

const calcBtn = document.getElementById('calcBtn');
const exampleBtn = document.getElementById('exampleBtn');
const errorBox = document.getElementById('toolError');
const result = document.getElementById('result');

/* ---------- helpers ---------- */

function showError(msg) {
    errorBox.textContent = msg;
    errorBox.style.display = 'block';
}

function clearError() {
    errorBox.textContent = '';
    errorBox.style.display = 'none';
}

function esc(text) {
    const div = document.createElement('div');
    div.textContent = text == null ? '' : String(text);
    return div.innerHTML;
}

function money(value) {
    return `$${Number(value).toLocaleString('en-US')}`;
}

function num(value) {
    return Number(value).toLocaleString('en-US');
}

function titleCase(value) {
    const s = String(value || '');
    return s.charAt(0).toUpperCase() + s.slice(1);
}

/* ---------- request ---------- */

async function run() {
    clearError();

    const followers = document.getElementById('followers').value.trim();
    const engagementRate = document.getElementById('engagementRate').value.trim();

    if (followers === '') {
        showError('Enter your follower count first.');
        return;
    }
    if (engagementRate === '') {
        showError('Enter your engagement rate — the Engagement Rate Calculator works it out in ten seconds.');
        return;
    }

    const body = {
        followers,
        engagement_rate: engagementRate,
        niche: document.getElementById('niche').value,
        platform: document.getElementById('platform').value,
    };

    calcBtn.disabled = true;
    const original = calcBtn.innerHTML;
    calcBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Working out the range…';

    try {
        const res = await fetch(ENDPOINT, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
            showError(data.detail || 'Those numbers could not be used. Please check them and try again.');
            return;
        }
        render(data);
    } catch (err) {
        showError('Could not reach the calculator. Please try again in a moment.');
    } finally {
        calcBtn.disabled = false;
        calcBtn.innerHTML = original;
    }
}

/* ---------- render ---------- */

function render(data) {
    const range = data.estimated_range || {};
    document.getElementById('lowNum').textContent = money(range.low);
    document.getElementById('highNum').textContent = money(range.high);
    document.getElementById('rangeCaption').textContent =
        `${range.currency || 'USD'} · ${range.per || 'per sponsored post'}`;

    const i = data.inputs || {};
    document.getElementById('summaryLine').textContent =
        `${num(i.followers)} followers · ${Number(i.engagement_rate_pct).toFixed(2)}% engagement · ` +
        `${titleCase(i.niche)} · ${titleCase(i.platform)}`;

    const m = data.applied_multipliers || {};
    const band = m.platform_band_per_1k_followers || {};
    const rows = [
        [`Platform band (${money(band.low)}–${money(band.high)} per 1,000 followers)`, `${money(band.low)}–${money(band.high)}`],
        ['Engagement multiplier applied', `${m.engagement_multiplier}×`],
        ['Niche multiplier applied', `${m.niche_multiplier}×`],
        ['Midpoint of the range', money(data.midpoint)],
    ];
    document.getElementById('figureRows').innerHTML = rows
        .map(([label, value]) => `<tr><td>${esc(label)}</td><td>${esc(value)}</td></tr>`)
        .join('');

    document.getElementById('assumptionList').innerHTML = (data.assumptions || [])
        .map((a) => `<li><i class="fas fa-circle-info"></i><span>${esc(a)}</span></li>`)
        .join('');

    document.getElementById('formula').textContent = data.formula || '';
    document.getElementById('disclaimer').textContent = data.disclaimer || '';

    result.style.display = 'block';
    result.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/* ---------- example ---------- */

function loadExample() {
    document.getElementById('followers').value = '25000';
    document.getElementById('engagementRate').value = '3.5';
    document.getElementById('niche').value = 'tech';
    document.getElementById('platform').value = 'instagram';
    run();
}

/* ---------- wiring ---------- */

calcBtn.addEventListener('click', run);
exampleBtn.addEventListener('click', loadExample);

document.getElementById('followers').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); run(); }
});
document.getElementById('engagementRate').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); run(); }
});
