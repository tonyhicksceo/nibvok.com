// NIBVOK — Hook Ideas (frontend).
// Companion to pages/hook-ideas.html.
//
// Ideas are generated on the server (app/services/hook_rewrite.py) from the real
// 600-hook corpus: each one is a framework shape filled with the visitor's topic, and
// each names the real corpus rows that shape came from. This file only: validates input,
// calls the public endpoint, and renders the honest result.
//
// No lead capture here on purpose — the tool asks for nothing, so there is no marketing
// consent to collect and no field that could be mistaken for one.

const IDEAS_API = (window.NIBVOK_API_BASE || window.location.origin);

const MAX_CHARS = 200;

const topicInput = document.getElementById('topicInput');
const nicheSelect = document.getElementById('nicheSelect');
const ideasBtn = document.getElementById('ideasBtn');
const counter = document.getElementById('counter');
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

/* ---------- counter ---------- */

function updateCounter() {
    const n = topicInput.value.trim().length;
    counter.textContent = `${n} / ${MAX_CHARS}`;
    counter.classList.toggle('over', n > MAX_CHARS);
}

topicInput.addEventListener('input', updateCounter);

/* ---------- niches (loaded from the corpus, never hardcoded) ---------- */

// The niche list comes from the same endpoint that serves the framework library, so it
// cannot drift from the corpus. If the call fails the picker simply stays on "Any" -
// the generator works fine without a niche, so a failure here must not block the tool.
async function loadNiches() {
    try {
        const res = await fetch(`${IDEAS_API}/api/public/hook-frameworks`);
        if (!res.ok) return;
        const data = await res.json();
        const niches = [];
        (data.frameworks || []).forEach((fw) => {
            (fw.examples || []).forEach((ex) => {
                if (ex.niche && !niches.includes(ex.niche)) niches.push(ex.niche);
            });
        });
        niches.sort();
        niches.forEach((n) => {
            const opt = document.createElement('option');
            opt.value = n;
            opt.textContent = n;
            nicheSelect.appendChild(opt);
        });
    } catch (err) {
        /* non-fatal: the tool works without a niche */
    }
}

/* ---------- examples ---------- */

document.getElementById('examples').addEventListener('click', (e) => {
    const btn = e.target.closest('.ox-example');
    if (!btn) return;
    topicInput.value = btn.dataset.topic || '';
    updateCounter();
    runIdeas();
});

/* ---------- render ---------- */

function render(data) {
    const ideas = data.ideas || [];
    const used = data.frameworks_used || [];

    document.getElementById('summary').innerHTML =
        `<strong>${esc(ideas.length)} ideas</strong> across ${esc(used.length)} framework shapes` +
        (data.niche ? ` · shaped for <span class="ox-badge">${esc(data.niche)}</span>` : '') +
        ` · topic <span class="ox-badge neutral">${esc(data.topic)}</span>`;

    document.getElementById('ideaList').innerHTML = ideas.map((idea) => {
        const refs = (idea.structure_from || [])
            .map((id) => `<a href="hook-frameworks.html">${esc(id)}</a>`)
            .join(', ');
        return `<div class="ox-idea">
            <div class="ox-idea-head">
                <span class="ox-idea-fw">${esc(idea.framework)}</span>
                <span class="ox-idea-fit">structural fit ${esc(idea.structural_fit)} / 100</span>
            </div>
            <blockquote>${esc(idea.hook)}</blockquote>
            <div class="ox-idea-foot">
                <button class="ox-idea-copy" data-copy="${esc(idea.hook)}">
                    <i class="fas fa-copy"></i> Copy
                </button>
                ${refs ? `<span>shape from corpus rows ${refs}</span>` : ''}
            </div>
        </div>`;
    }).join('');

    document.getElementById('notMeasured').textContent = data.not_measured || '';
    document.getElementById('limitations').textContent = (data.limitations || []).join(' ');

    result.style.display = 'block';
    result.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// Copy buttons, delegated so re-rendering does not need new listeners.
document.getElementById('ideaList').addEventListener('click', async (e) => {
    const btn = e.target.closest('.ox-idea-copy');
    if (!btn) return;
    const text = btn.dataset.copy || '';
    try {
        await navigator.clipboard.writeText(text);
        btn.innerHTML = '<i class="fas fa-check"></i> Copied';
    } catch (err) {
        btn.innerHTML = '<i class="fas fa-check"></i> Select manually';
    }
    setTimeout(() => { btn.innerHTML = '<i class="fas fa-copy"></i> Copy'; }, 2000);
});

/* ---------- request ---------- */

async function runIdeas() {
    clearError();
    const topic = topicInput.value.trim();

    if (!topic) {
        showError('Enter a topic first.');
        return;
    }
    if (topic.length > MAX_CHARS) {
        showError(`That is ${topic.length} characters — the limit is ${MAX_CHARS}.`);
        return;
    }

    ideasBtn.disabled = true;
    const original = ideasBtn.innerHTML;
    ideasBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Generating…';

    try {
        const res = await fetch(`${IDEAS_API}/api/public/hook-ideas`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ topic, niche: nicheSelect.value || '' }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
            showError(data.detail || 'Those ideas could not be generated. Please try again.');
            return;
        }
        render(data);
    } catch (err) {
        showError('Could not reach the generator. Please try again in a moment.');
    } finally {
        ideasBtn.disabled = false;
        ideasBtn.innerHTML = original;
    }
}

ideasBtn.addEventListener('click', runIdeas);

topicInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') runIdeas();
});

updateCounter();
loadNiches();
