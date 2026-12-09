// NIBVOK — Engagement Rate Calculator (frontend).
// Companion to pages/engagement-rate-calculator.html.
//
// The arithmetic happens on the server (app/routes/public_calculators.py), so
// the formula shown to the visitor, the bands and the wording all come from one
// place and cannot drift from the API. This file only: gathers the inputs, calls
// the public endpoint, and renders the result.

const CALC_API = (window.NIBVOK_API_BASE || window.location.origin);
const ENDPOINT = `${CALC_API}/api/public/engagement-rate`;

const calcBtn = document.getElementById('calcBtn');
const exampleBtn = document.getElementById('exampleBtn');
const errorBox = document.getElementById('toolError');
const result = document.getElementById('result');

const FIELDS = ['followers', 'likes', 'comments', 'shares', 'saves', 'posts'];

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

function num(value) {
    return Number(value).toLocaleString('en-US');
}

/* ---------- request ---------- */

// Blank inputs are omitted so the server applies its own default (0, or 1 for
// posts) rather than receiving the string "" or NaN.
function payload() {
    const body = {};
    FIELDS.forEach((id) => {
        const raw = document.getElementById(id).value.trim();
        if (raw !== '') body[id] = raw;
    });
    return body;
}

async function run() {
    clearError();

    const body = payload();
    if (body.followers === undefined) {
        showError('Enter your follower count first.');
        return;
    }

    calcBtn.disabled = true;
    const original = calcBtn.innerHTML;
    calcBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Calculating…';

    try {
        const res = await fetch(ENDPOINT, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
            // The endpoint returns ONE generic sentence for every bad input, and
            // a plain message on a 429. Never surface a raw status code.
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
    document.getElementById('rateNum').textContent =
        Number(data.engagement_rate_pct).toFixed(2);

    document.getElementById('bandBadge').textContent = data.band_label || '';
    document.getElementById('bandLabel').textContent =
        `${Number(data.engagement_rate_pct).toFixed(2)}% of followers engaged`;
    document.getElementById('reading').textContent = data.reading || '';

    const i = data.inputs || {};
    const rows = [
        ['Total engagement (likes + comments + shares + saves)', num(data.total_engagement)],
        ['Followers', num(i.followers)],
        ['Posts counted', num(i.posts)],
        ['Engagement per post', num(Math.round((data.total_engagement || 0) / (i.posts || 1)))],
        ['Engagement rate per post', `${Number(data.per_post_pct).toFixed(2)}%`],
    ];
    document.getElementById('figureRows').innerHTML = rows
        .map(([label, value]) => `<tr><td>${esc(label)}</td><td>${esc(value)}</td></tr>`)
        .join('');

    document.getElementById('formula').textContent = data.formula || '';
    document.getElementById('benchmarkNote').textContent = data.benchmark_note || '';

    result.style.display = 'block';
    result.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/* ---------- example ---------- */

const EXAMPLE = {
    followers: '10000',
    likes: '400',
    comments: '50',
    shares: '30',
    saves: '20',
    posts: '1',
};

function loadExample() {
    Object.entries(EXAMPLE).forEach(([id, value]) => {
        document.getElementById(id).value = value;
    });
    run();
}

/* ---------- wiring ---------- */

calcBtn.addEventListener('click', run);
exampleBtn.addEventListener('click', loadExample);

// Enter in any field submits — the expected behaviour for a small form.
FIELDS.forEach((id) => {
    document.getElementById(id).addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            run();
        }
    });
});
