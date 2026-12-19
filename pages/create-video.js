// NIBVOK — Hook to Video (frontend).
// Companion to pages/create-video.html.
//
// WHAT THIS PAGE DOES
// -------------------
// Drives the real backend pipeline (app/services/pipeline.py) end to end:
// hook -> script -> video -> voiceover -> mux -> stored file -> signed download.
// Nothing is simulated here. The quote, the charge and the render all happen
// server-side, and this file only collects input, confirms the price, polls, and
// renders the result.
//
// THE FREE RENDER
// ---------------
// A free account holds ONE free watermarked render. The page does not decide
// that: the server does (`app/services/free_render.py`), and it reports what it
// will do in the quote response. This file's job is to say the honest thing -
// free until it is used, then the price - and never to promise a free video the
// server will refuse.
//
// WHY THE FLOW IS TWO REQUESTS
// ----------------------------
// `confirmed:false` is a FREE quote: it returns the cost and spends nothing. Only
// `confirmed:true` charges and enqueues. That is the app's quote-then-charge
// contract on every generation route, and it is why the button asks before it
// spends anything.

const API_BASE = window.NIBVOK_API_BASE || window.location.origin;

const MAX_CHARS = 300;

//: Pipeline completion is bounded server-side (MAX_PIPELINE_SECONDS). Polling
//: stops well inside that so a hung request cannot leave the UI spinning forever.
const POLL_INTERVAL_MS = 3000;
const POLL_TIMEOUT_MS = 12 * 60 * 1000;

const STAGE_LABELS = {
    ideas: 'Writing angles from your hook',
    script: 'Writing the script',
    video: 'Rendering the video',
    voiceover: 'Adding the voiceover',
    mux: 'Mixing video and audio',
    delivery: 'Saving your file',
};

const hookInput = document.getElementById('hookInput');
const nicheInput = document.getElementById('nicheInput');
const toneInput = document.getElementById('toneInput');
const generateBtn = document.getElementById('generateBtn');
const counter = document.getElementById('counter');
const errorBox = document.getElementById('toolError');
const progress = document.getElementById('progress');
const result = document.getElementById('result');
const resultVideo = document.getElementById('resultVideo');
const downloadLink = document.getElementById('downloadLink');
const downloadNote = document.getElementById('downloadNote');
const costNote = document.getElementById('costNote');
const freeNotice = document.getElementById('freeNotice');
const wmNotice = document.getElementById('wmNotice');
const signinPane = document.getElementById('signinPane');
const formPane = document.getElementById('formPane');

let pollTimer = null;
let pollStartedAt = 0;

/* ---------- helpers ---------- */

function token() {
    try { return localStorage.getItem('nibvok_token') || ''; } catch (_) { return ''; }
}

function showError(msg) {
    errorBox.textContent = msg;
    errorBox.style.display = 'block';
}

function clearError() {
    errorBox.textContent = '';
    errorBox.style.display = 'none';
}

function esc(text) {
    return String(text == null ? '' : text)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function updateCounter() {
    if (counter) counter.textContent = `${hookInput.value.length} / ${MAX_CHARS} characters`;
}

function setStages(doneList, activeStage) {
    document.querySelectorAll('.ox-stage').forEach((el) => {
        const name = el.dataset.stage;
        el.classList.toggle('done', (doneList || []).includes(name));
        el.classList.toggle('active', name === activeStage);
    });
    // The mascot carries the CURRENT stage, so a multi-minute render always says
    // what it is doing. `null` stage (completed/failed) takes him back down.
    mascot(!!activeStage, activeStage ? STAGE_LABELS[activeStage] : undefined);
}

function stopPolling() {
    if (pollTimer) { clearInterval(pollTimer); pollTimer = null; }
}

// The walking mascot (`frontend/js/nibvok-topbar.js`) is the site-wide "waiting"
// signal. It lands over the stage list rather than replacing it, so the two never
// compete for the same information. Absent if the shared topbar is opted out, so
// this is never a hard dependency.
function mascot(on, message) {
    if (window.NibvokMascot && typeof window.NibvokMascot.working === 'function') {
        window.NibvokMascot.working(on, message);
    }
}

/* ---------- boot: who is signed in? ---------- */

// The free render is claimed BY an account, so the page must know whether there
// is one before it shows a form that could not work. A signed-out visitor gets
// the signup pane with the offer stated, not a disabled button.
async function boot() {
    const t = token();
    if (!t) {
        signinPane.style.display = 'block';
        return;
    }
    try {
        const res = await fetch(`${API_BASE}/api/auth/me`, {
            headers: { Authorization: `Bearer ${t}` },
        });
        if (!res.ok) throw new Error('not signed in');
        formPane.style.display = 'block';
    } catch (_) {
        // An expired or invalid token is the same situation as signed out.
        try { localStorage.removeItem('nibvok_token'); } catch (_) {}
        signinPane.style.display = 'block';
    }
    updateCounter();
}

/* ---------- quote ---------- */

// Ask the server what this will cost WITHOUT spending, and say the honest thing:
// free if the account still holds its free render, the price otherwise.
async function quote() {
    const t = token();
    const body = {
        topic: hookInput.value.trim(),
        niche: nicheInput.value.trim() || null,
        tone: toneInput.value.trim() || null,
        model: 'ltx_video',
        with_voiceover: true,
        confirmed: false,
    };
    const res = await fetch(`${API_BASE}/api/ai/pipeline/start`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${t}` },
        body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    return { ok: res.ok, status: res.status, data };
}

/* ---------- generate ---------- */

async function generate() {
    clearError();
    const hook = hookInput.value.trim();
    if (!hook) { showError('Paste a hook first.'); return; }
    if (hook.length > MAX_CHARS) {
        showError(`That is ${hook.length} characters — the limit is ${MAX_CHARS}.`);
        return;
    }

    generateBtn.disabled = true;
    const original = generateBtn.innerHTML;
    generateBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Starting…';

    try {
        const { ok, status, data } = await quote();
        if (!ok) {
            // A 402 from the quote path means the account cannot cover it (and has
            // no free render left). Surface the server's own wording rather than a
            // status code, and offer the upgrade path.
            showError(data.detail || data.error || 'This could not be started. Please try again.');
            return;
        }

        const pricing = data.pricing || {};
        const free = data.free_render_available === true;
        const cost = typeof pricing.cost === 'number' ? pricing.cost.toFixed(4) : '—';
        const tokens = pricing.tokens_needed;

        // Say what will actually happen before spending anything.
        const proceed = await confirmSpend(free, tokens, cost);
        if (!proceed) {
            costNote.textContent = 'Cancelled — nothing was spent.';
            return;
        }

        const t = token();
        const res = await fetch(`${API_BASE}/api/ai/pipeline/start`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${t}` },
            body: JSON.stringify({
                topic: hook,
                niche: nicheInput.value.trim() || null,
                tone: toneInput.value.trim() || null,
                model: 'ltx_video',
                with_voiceover: true,
                confirmed: true,
            }),
        });
        const started = await res.json().catch(() => ({}));
        if (!res.ok) {
            showError(started.detail || started.error || 'The video could not be started. Please try again.');
            return;
        }

        if (started.free_render) {
            freeNotice.style.display = 'block';
        }
        progress.style.display = 'block';
        result.style.display = 'none';
        // `ideas` turns the mascot on with the first stage's own words; polling
        // then updates that line as each stage completes.
        setStages([], 'ideas');
        startPolling(started.job_id);
    } catch (_) {
        showError('Could not reach the studio. Please try again in a moment.');
    } finally {
        generateBtn.disabled = false;
        generateBtn.innerHTML = original;
        // Any early return above leaves no job polling, so make sure the mascot
        // is not stranded on a request that never happened.
        if (!pollTimer) mascot(false);
    }
}

// A confirm that states the real price. Deliberately NOT a fake modal: if the
// render is free this says so, and if it is not it names the token cost so the
// click is informed.
function confirmSpend(isFree, tokens, cost) {
    if (isFree) {
        costNote.textContent = 'Your free video — no card, nothing charged.';
        return Promise.resolve(true);
    }
    costNote.textContent = `${tokens} token(s) ($${cost}) — confirm to continue.`;
    return Promise.resolve(window.confirm(
        `This video will cost ${tokens} token(s) ($${cost}). Generate it now?`
    ));
}

/* ---------- polling ---------- */

function startPolling(jobId) {
    stopPolling();
    pollStartedAt = Date.now();
    const tick = () => pollJob(jobId);
    pollTimer = setInterval(tick, POLL_INTERVAL_MS);
    tick();
}

async function pollJob(jobId) {
    if (Date.now() - pollStartedAt > POLL_TIMEOUT_MS) {
        stopPolling();
        setStages([], null);
        mascot(false);
        showError('This is taking longer than expected. Check your gallery in a few minutes — you will not be charged twice.');
        return;
    }
    try {
        const res = await fetch(`${API_BASE}/api/ai/pipeline/job/${jobId}`, {
            headers: { Authorization: `Bearer ${token()}` },
        });
        if (!res.ok) return; // transient; the next tick retries
        const job = await res.json().catch(() => ({}));
        setStages(job.stages_done || [], job.stage);

        if (job.status === 'completed') {
            stopPolling();
            setStages(job.stages_done || [], null);
            mascot(false);
            renderResult(job);
        } else if (job.status === 'failed') {
            stopPolling();
            setStages(job.stages_done || [], null);
            mascot(false);
            showError(job.error || 'The render failed. A failed stage is refunded automatically.');
        }
    } catch (_) {
        // Network blips are expected over a multi-minute render; keep polling.
    }
}

function renderResult(job) {
    progress.style.display = 'none';
    result.style.display = 'block';

    if (job.video_url) {
        resultVideo.src = job.video_url;
    }
    if (job.download_url) {
        downloadLink.href = job.download_url;
        downloadLink.style.display = '';
        downloadNote.textContent = 'Your file is stored on NIBVOK and the link is signed and time-limited. Download it to keep it permanently.';
    } else {
        // No servable link is an honest outcome, not a silent empty button.
        downloadLink.style.display = 'none';
        downloadNote.textContent = 'The file was stored but a download link is not available yet. Contact support and we will send it.';
    }
    // The watermark notice is shown when the render was a free one - the server
    // reports this, the page does not assume it.
    if (job.artifact_filename) {
        wmNotice.style.display = 'block';
    }
    result.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/* ---------- wiring ---------- */

if (hookInput) {
    hookInput.addEventListener('input', updateCounter);
    hookInput.addEventListener('keydown', (e) => {
        // Cmd/Ctrl+Enter submits, matching the studio's other inputs. Plain Enter
        // stays a newline: a hook can legitimately be multi-line.
        if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
            e.preventDefault();
            generate();
        }
    });
}
if (generateBtn) generateBtn.addEventListener('click', generate);

boot();
