// NIBVOK — Hook Strength Checker (frontend).
// Companion to pages/hook-strength-checker.html.
//
// The scoring happens on the server (app/services/hook_score.py) against the real
// 600-hook corpus, so the page never inlines the corpus and never scores in JS.
// This file only: validates input, calls the public endpoint, and renders the
// honest result (structure measured, performance NOT predicted).
//
// Lead capture: name + email are required for a result. The marketing checkbox is
// OPTIONAL, unchecked by default, and is sent as-is — it is never a condition of
// seeing the score, and an unticked box is transmitted as an explicit false so
// the server records a decline rather than guessing at consent.
//
// UTM attribution: the query string is read ONCE at page load and the values are
// held for the page's lifetime, so they survive the visitor editing the hook,
// trying an example, or re-submitting. Reading them at submit time would lose the
// ad attribution after any navigation that drops the query string.

const HOOK_API = (window.NIBVOK_API_BASE || window.location.origin);

const MAX_CHARS = 300;

//: The UTM keys the endpoint accepts. Captured at load, sent with the POST.
const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign'];

//: Capture the ad-attribution values at LOAD time, not at submit time.
//: `tiktok_ads` (Tony's ad) is the driving case: it must reach the POST even
//: though the visitor may sit on the page for minutes first.
const UTM = (() => {
    const params = new URLSearchParams(window.location.search);
    const found = {};
    UTM_KEYS.forEach((key) => {
        const value = (params.get(key) || '').trim();
        if (value) found[key] = value;
    });
    return found;
})();

const input = document.getElementById('hookInput');
const checkBtn = document.getElementById('checkBtn');
const counter = document.getElementById('counter');
const errorBox = document.getElementById('toolError');
const result = document.getElementById('result');
const nameInput = document.getElementById('nameInput');
const emailInput = document.getElementById('emailInput');
const marketingOptIn = document.getElementById('marketingOptIn');
const websiteInput = document.getElementById('websiteInput');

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

function subClass(score) {
    if (score >= 70) return 'good';
    if (score >= 45) return 'warn';
    return 'bad';
}

/* ---------- counter ---------- */

function updateCounter() {
    const n = input.value.trim().length;
    counter.textContent = `${n} / ${MAX_CHARS}`;
    counter.classList.toggle('over', n > MAX_CHARS);
}

input.addEventListener('input', updateCounter);

/* ---------- examples ---------- */

document.getElementById('examples').addEventListener('click', (e) => {
    const btn = e.target.closest('.ox-example');
    if (!btn) return;
    input.value = btn.dataset.hook || '';
    updateCounter();
    // `data-example` is the INDEX of this hook in the server's own canonical
    // list. Passing it makes the server score ITS copy and skip the email gate,
    // so a visitor sees a real result before being asked for anything. The gate
    // still applies to any hook they paste themselves (runCheck() with no arg).
    runCheck(btn.dataset.example);
});

/* ---------- render ---------- */

function render(data) {
    const score = Number(data.score) || 0;
    document.getElementById('scoreNum').textContent = score;
    document.getElementById('scoreMeter').style.width = `${score}%`;
    document.getElementById('verdict').textContent = data.verdict || '';

    const badges = [];
    const m = data.matched || {};
    if (m.framework && m.framework !== 'unmatched') {
        const pct = Math.round((m.framework_confidence || 0) * 100);
        badges.push(`<span class="ox-badge"><i class="fas fa-shapes"></i> ${esc(m.framework)} · ${pct}% match</span>`);
    } else {
        badges.push('<span class="ox-badge neutral">No clear framework match</span>');
    }
    if (m.niche) {
        const pct = Math.round((m.niche_confidence || 0) * 100);
        badges.push(`<span class="ox-badge neutral"><i class="fas fa-tag"></i> ${esc(m.niche)} · ${pct}%</span>`);
    }
    document.getElementById('badges').innerHTML = badges.join('');

    document.getElementById('measuredNote').textContent = data.measured || '';

    // Feature table — every row states the value, the corpus norm, and the sub-score.
    const rows = (data.features || []).map((f) => {
        const sub = Math.round(f.subscore);
        return `<tr>
            <td>${esc(f.label)}<span class="norm">${esc(f.note || '')}</span></td>
            <td>${esc(f.value)}</td>
            <td><span class="norm" style="margin:0;">${esc(f.corpus_norm || '')}</span></td>
            <td class="sub ${subClass(f.subscore)}">${sub}</td>
        </tr>`;
    });
    document.getElementById('featureRows').innerHTML = rows.join('');

    document.getElementById('feedbackList').innerHTML =
        (data.feedback || []).map((n) => `<li><i class="fas fa-lightbulb"></i><span>${esc(n)}</span></li>`).join('');

    result.style.display = 'block';
    result.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/* ---------- request ---------- */

// A cheap client-side sanity check ONLY, so the visitor gets a fast, clear
// message. The server re-validates and is the authority; this must never be
// treated as the gate. Matches the server's one-generic-message approach.
function isValidEmail(value) {
    const v = (value || '').trim();
    if (!v || v.includes(' ') || v.split('@').length !== 2) return false;
    const [local, domain] = v.split('@');
    return !!local && domain.includes('.') && !domain.startsWith('.') && !domain.endsWith('.');
}

async function runCheck(exampleIndex) {
    clearError();
    const hook = input.value.trim();

    // A published example is identified by INDEX and scored from the server's own
    // copy, so it needs neither a hook nor an email. Identifying it by index (not
    // by echoing the text back) is what stops this free path from being used to
    // score an arbitrary hook.
    //
    // Guarded to a non-negative INTEGER: the submit button's own click listener
    // calls runCheck() with no argument, but a listener wired as
    // `addEventListener('click', runCheck)` would hand us the MouseEvent here and
    // silently turn every submission into an "example". Accepting only a real
    // index string/number makes that mistake impossible.
    const asIndex = Number(exampleIndex);
    const isExample =
        (typeof exampleIndex === 'string' || typeof exampleIndex === 'number') &&
        Number.isInteger(asIndex) && asIndex >= 0;

    if (!isExample) {
        if (!hook) {
            showError('Paste a hook first.');
            return;
        }
        if (hook.length > MAX_CHARS) {
            showError(`That is ${hook.length} characters — the limit is ${MAX_CHARS}.`);
            return;
        }
    }

    // Name + email are required for a hook the visitor typed themselves. The
    // marketing checkbox is NOT part of this check: declining it must still
    // return a score. Examples are deliberately exempt — they demonstrate the
    // tool, and gating them lost the visitor before they saw any value.
    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    if (!isExample) {
        nameInput.classList.toggle('invalid', !name);
        emailInput.classList.toggle('invalid', !isValidEmail(email));
        if (!name || !isValidEmail(email)) {
            showError('Enter your name and a valid email address to see your result.');
            return;
        }
    }

    checkBtn.disabled = true;
    const original = checkBtn.innerHTML;
    checkBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Checking…';

    try {
        const res = await fetch(`${HOOK_API}/api/public/hook-score`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(
                isExample
                    ? { hook, example: asIndex, ...UTM }
                    : {
                        hook,
                        name,
                        email,
                        // Sent as the raw boolean; an unticked box must reach the
                        // server as false so it is recorded as a DECLINE, never
                        // inferred away.
                        marketing_consent: marketingOptIn.checked === true,
                        website: websiteInput.value,
                        // Ad attribution, from the load-time capture above.
                        ...UTM,
                      }
            ),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
            // A 429 carries a plain, human message; anything else uses the
            // endpoint's generic refusal. Never surface a raw status code.
            showError(data.detail || 'The hook could not be checked. Please try again.');
            return;
        }
        render(data);
    } catch (err) {
        showError('Could not reach the checker. Please try again in a moment.');
    } finally {
        checkBtn.disabled = false;
        checkBtn.innerHTML = original;
    }
}

checkBtn.addEventListener('click', () => runCheck());

// Ctrl/Cmd + Enter submits from the textarea.
input.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') runCheck();
});

updateCounter();
