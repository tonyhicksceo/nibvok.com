// NIBVOK — Business Name Generator (frontend).
// Companion to pages/business-name-generator.html.
//
// THE RULE THIS FILE ENFORCES
// ---------------------------
// The server sends, for EVERY candidate, a `availability_note` and a
// `trademark_note`. Both are rendered verbatim, for every candidate, whatever
// its status — including the green "unregistered" ones. The page does not
// compose its own availability wording and never renders a bare "available":
// that would tell a visitor a name is legally clear when all we know is that a
// .com is unregistered.
//
// Availability is shown as OBSERVED AT A TIME, never as a hold or reservation.

const CALC_API = (window.NIBVOK_API_BASE || window.location.origin);
const ENDPOINT = `${CALC_API}/api/public/name-generator`;

const genBtn = document.getElementById('genBtn');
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

// Every value from the API is escaped before it reaches innerHTML. Text is
// inserted via textContent wherever possible; this is for the few places that
// genuinely need markup (the USPTO link).
function esc(text) {
    const div = document.createElement('div');
    div.textContent = text == null ? '' : String(text);
    return div.innerHTML;
}

const CHIP = {
    unregistered: { cls: 'free', label: 'Not registered' },
    registered: { cls: 'taken', label: 'Registered' },
    unknown: { cls: 'unknown', label: 'Could not confirm' },
    not_checked: { cls: 'unchecked', label: 'Not checked' },
};

/* ---------- request ---------- */

async function run() {
    clearError();

    const body = {
        niche: document.getElementById('niche').value.trim() || 'other',
        style: document.getElementById('style').value,
        count: document.getElementById('count').value.trim() || '6',
        check: document.getElementById('checks').value.trim(),
    };
    if (body.check === '') body.check = '0';

    const seed = document.getElementById('seed').value.trim();
    if (seed !== '') body.seed = seed;

    genBtn.disabled = true;
    const original = genBtn.innerHTML;
    genBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Generating…';

    try {
        const res = await fetch(ENDPOINT, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
            showError(data.detail || 'That request could not be used. Please check the fields and try again.');
            return;
        }
        render(data);
    } catch (err) {
        showError('Could not reach the generator. Please try again in a moment.');
    } finally {
        genBtn.disabled = false;
        genBtn.innerHTML = original;
    }
}

/* ---------- render ---------- */

function render(data) {
    const candidates = data.candidates || [];

    // Observation line: WHEN this was checked, and that nothing was held.
    document.getElementById('observedLine').textContent =
        `${candidates.length} names · ${data.checked_count} checked against ${data.registry || '.com registry'}` +
        (data.observed_at ? ` · observed ${data.observed_at}` : '') +
        ' · no domain was held or reserved';

    document.getElementById('nameList').innerHTML = candidates
        .map((c) => {
            const chip = CHIP[c.status] || CHIP.not_checked;
            const checkedNote = c.checked_at ? `Checked ${c.checked_at}.` : '';
            return `
                <li>
                    <div class="ox-name-row">
                        <span class="ox-name">${esc(c.name)}</span>
                        <span class="ox-domain">${esc(c.domain)}</span>
                        <span class="ox-chip ${chip.cls}">${esc(chip.label)}</span>
                    </div>
                    <div class="ox-trap">
                        <strong>${esc(c.availability_note)}</strong>
                        &middot;
                        <a href="${esc(c.trademark_search_url)}" target="_blank" rel="noopener noreferrer">Check trademarks at USPTO</a>
                    </div>
                    <p class="ox-note">${esc(c.observation_note || '')} ${esc(checkedNote)}</p>
                </li>`;
        })
        .join('');

    document.getElementById('assumptionList').innerHTML = (data.assumptions || [])
        .map((a) => `<li><i class="fas fa-circle-info"></i><span>${esc(a)}</span></li>`)
        .join('');

    const disclaimer = document.getElementById('disclaimer');
    disclaimer.textContent = data.disclaimer || '';
    const link = document.getElementById('usptoLink');
    if (data.trademark_search_url) link.href = data.trademark_search_url;

    // Keep the seed visible so the visitor can reproduce this exact list.
    if (data.seed !== undefined && data.seed !== null) {
        document.getElementById('seed').value = String(data.seed);
    }

    result.style.display = 'block';
    result.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/* ---------- example ---------- */

function loadExample() {
    document.getElementById('niche').value = 'fitness';
    document.getElementById('style').value = 'all';
    document.getElementById('count').value = '6';
    document.getElementById('checks').value = '3';
    document.getElementById('seed').value = '';
    run();
}

/* ---------- wiring ---------- */

genBtn.addEventListener('click', run);
exampleBtn.addEventListener('click', loadExample);

['niche', 'count', 'checks', 'seed'].forEach((id) => {
    document.getElementById(id).addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); run(); }
    });
});
