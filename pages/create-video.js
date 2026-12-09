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

// Owner 2026-09-22: the in-page generate form was removed ("eliminate section 3"),
// so this file no longer drives a render. It drives the DEMO (type-an-example-hook,
// play the sample clip) and the free hook score. A signed-in creator generates in
// the Studio, which owns the generate UI and the token balance.
const signinPane = document.getElementById('signinPane');
const studioPane = document.getElementById('studioPane');

/* ---------- helpers ---------- */

// `esc` is the one helper both remaining features share (the demo's typed text
// and the score's rendered result); the rest of the old pipeline block was
// removed along with the generate form.
function esc(text) {
    return String(text == null ? '' : text)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

// Kept: `boot()` still asks the server who is signed in, and that call needs the
// stored token. (`token()` lived in the removed pipeline block and went with it,
// which is exactly the kind of dangling reference a syntax check cannot catch.)
function token() {
    try { return localStorage.getItem('nibvok_token') || ''; } catch (_) { return ''; }
}

/* ---------- boot: who is signed in? ---------- */

// Owner 2026-09-22: the page no longer renders a video, so there is no form to
// reveal. A signed-in visitor is pointed at the Studio (which owns generation and
// the token balance); a signed-out one gets the free-account pane. The server's
// `/api/auth/me` is still the authority on which - the page does not trust the
// mere presence of a token.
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
        studioPane.style.display = 'block';
    } catch (_) {
        // An expired or invalid token is the same situation as signed out.
        try { localStorage.removeItem('nibvok_token'); } catch (_) {}
        signinPane.style.display = 'block';
    }
}

/* ---------- demo of the action (owner 2026-09-22) ---------- */

// PUBLIC and free: types an example hook AND plays a SAMPLE clip alongside it.
// This makes NO fetch, spends NO tokens and calls NO model, so unlimited visitors
// cost nothing - which is the point. A real free render for every visitor would
// cost money per head, and the cheap model renders a distorted figure.
//
// Owner 2026-09-22: "when the ai types, sync the video to start at the same time
// (we must hear womans voice to keep user engaged)." So the clip starts WITH the
// typing rather than appearing after it, and it plays UNMUTED. The clip is a real
// Veo render whose OWN audio track carries a female voiceover (`landing-ai-action-
// video.mp4`, AAC stereo), so unmuting is what delivers the voice - there is no
// separate TTS bolted on here.
//
// Browsers refuse an audible autoplay until the visitor has interacted, and that
// refusal is handled rather than hidden: the picture still runs (muted) and a
// "Play with sound" button appears for one-tap audio. A silently frozen frame is
// the one outcome that would not do.
const DEMO_HOOKS = [
    'Stop making this $500 mistake with your meal prep',
    'Nobody tells you this about growing on TikTok',
    'I asked AI one question and it rewrote my content plan',
];
function runDemo() {
    const target = document.getElementById('demoHook');
    const media = document.getElementById('demoMedia');
    const demoVideo = document.getElementById('demoVideo');
    const soundBtn = document.getElementById('demoSoundBtn');
    if (!target) return;

    const reveal = () => { if (media) media.classList.add('on'); };

    // One-tap audio for the visitor whose browser refused an audible autoplay.
    if (soundBtn) {
        soundBtn.addEventListener('click', () => {
            soundBtn.hidden = true;
            if (!demoVideo) return;
            demoVideo.muted = false;
            demoVideo.currentTime = 0;
            const p = demoVideo.play();
            if (p && p.catch) p.catch(() => { soundBtn.hidden = false; });
        });
    }

    // Start the sample clip in step with the typing, WITH its voiceover. A refused
    // audible play() falls back to a muted play (so the picture still moves) plus
    // the sound button - never a silently frozen frame.
    const startClip = () => {
        if (!demoVideo) return;
        const mutedFallback = () => {
            demoVideo.muted = true;
            if (soundBtn) soundBtn.hidden = false;
            const q = demoVideo.play();
            if (q && q.catch) q.catch(() => { /* controls remain for a manual start */ });
        };
        demoVideo.muted = false;
        const p = demoVideo.play();
        if (p && p.catch) p.catch(mutedFallback);
    };

    const prefersReduced = window.matchMedia
        && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
        // Finished text, no typewriter. The clip is still offered, with its voice.
        target.textContent = DEMO_HOOKS[0];
        reveal();
        startClip();
        return;
    }

    let hook = 0;
    let char = 0;
    let deleting = false;
    let timer = null;

    const draw = () => {
        target.innerHTML = esc(DEMO_HOOKS[hook].slice(0, char))
            + '<span class="ox-demo-caret"></span>';
    };

    const step = () => {
        const text = DEMO_HOOKS[hook];
        if (!deleting) {
            char += 1;
            draw();
            if (char >= text.length) {
                deleting = true;
                timer = setTimeout(step, 2800);
                return;
            }
            timer = setTimeout(step, 42);
            return;
        }
        char -= 2;
        if (char <= 0) {
            char = 0;
            deleting = false;
            hook = (hook + 1) % DEMO_HOOKS.length;
            timer = setTimeout(step, 420);
            return;
        }
        draw();
        timer = setTimeout(step, 20);
    };

    // The clip LOOPS while the demo runs, so the voice keeps carrying the sample
    // instead of falling silent after its four seconds. Reveal and play happen in
    // the SAME tick as the first typed character, so the words and the voice
    // arrive together. (The old build revealed the clip only AFTER typing finished
    // and stopped the typing the moment it played - both of which this replaces.)
    if (demoVideo) demoVideo.loop = true;
    reveal();
    startClip();
    step();
}

/* ---------- wiring ---------- */

// Owner 2026-09-22: the old wiring bound the removed generate form (its input,
// Cmd/Ctrl+Enter, and the button). Those elements no longer exist, so an
// `if (hookInput)` here would now throw a ReferenceError - there is no such
// binding at all - and take boot() and the demo down with it. The demo and the
// score wire themselves where they are defined.

boot();
runDemo();

/* ---------- free hook score (owner 2026-09-22) ---------- */

// The second section's free action is a SCORE, not a video. A score is a
// deterministic offline measurement against the 600-hook corpus
// (app/services/hook_score.py); a video is a paid model call. So the free,
// no-account action is the score and the video is reserved for an account.
//
// Same public endpoint and the same contract as pages/hook-strength-checker.html:
//   * name + email are required for a hook the visitor TYPED (the tool is a lead
//     generator, and the result is what they came for);
//   * the marketing checkbox is optional, unchecked by default, and is sent as the
//     raw boolean so an unticked box is recorded as a DECLINE rather than guessed
//     at. It is never a condition of seeing the score;
//   * `website` is the honeypot.
//
// Nothing here spends a token or calls a model.

const SCORE_API = (window.NIBVOK_API_BASE || window.location.origin);
const SCORE_MAX_CHARS = 300;

//: Ad attribution, read ONCE at load: the values must survive the visitor editing
//: the hook or re-submitting, which a submit-time read would lose.
const SCORE_UTM = (() => {
    const params = new URLSearchParams(window.location.search);
    const found = {};
    ['utm_source', 'utm_medium', 'utm_campaign'].forEach((key) => {
        const value = (params.get(key) || '').trim();
        if (value) found[key] = value;
    });
    return found;
})();

const scoreHookInput = document.getElementById('scoreHookInput');
const scoreCounter = document.getElementById('scoreCounter');
const scoreNameInput = document.getElementById('scoreNameInput');
const scoreEmailInput = document.getElementById('scoreEmailInput');
const scoreMarketing = document.getElementById('scoreMarketing');
const scoreWebsite = document.getElementById('scoreWebsite');
const scoreBtn = document.getElementById('scoreBtn');
const scoreError = document.getElementById('scoreError');
const scoreResult = document.getElementById('scoreResult');

function scoreShowError(msg) {
    if (!scoreError) return;
    scoreError.textContent = msg;
    scoreError.style.display = 'block';
}

function scoreClearError() {
    if (!scoreError) return;
    scoreError.textContent = '';
    scoreError.style.display = 'none';
}

function subClass(score) {
    if (score >= 70) return 'good';
    if (score >= 45) return 'warn';
    return 'bad';
}

// Client-side sanity only, so a typo gets a fast clear message. The server
// re-validates and is the authority.
function isValidEmail(value) {
    const v = (value || '').trim();
    if (!v || v.includes(' ') || v.split('@').length !== 2) return false;
    const [local, domain] = v.split('@');
    return !!local && domain.includes('.') && !domain.startsWith('.') && !domain.endsWith('.');
}

function updateScoreCounter() {
    if (!scoreCounter || !scoreHookInput) return;
    scoreCounter.textContent = `${scoreHookInput.value.length} / ${SCORE_MAX_CHARS} characters`;
}

function renderScore(data) {
    const score = Number(data.score) || 0;
    document.getElementById('scoreNum').textContent = score;
    document.getElementById('scoreMeter').style.width = `${score}%`;
    document.getElementById('scoreVerdict').textContent = data.verdict || '';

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
    document.getElementById('scoreBadges').innerHTML = badges.join('');
    document.getElementById('scoreMeasured').textContent = data.measured || '';

    document.getElementById('scoreFeatureRows').innerHTML = (data.features || []).map((f) => {
        const sub = Math.round(f.subscore);
        return `<tr>
            <td>${esc(f.label)}<span class="norm">${esc(f.note || '')}</span></td>
            <td>${esc(f.value)}</td>
            <td><span class="norm" style="margin:0;">${esc(f.corpus_norm || '')}</span></td>
            <td class="sub ${subClass(f.subscore)}">${sub}</td>
        </tr>`;
    }).join('');

    document.getElementById('scoreFeedbackList').innerHTML =
        (data.feedback || []).map((n) => `<li><i class="fas fa-lightbulb"></i><span>${esc(n)}</span></li>`).join('');

    scoreResult.style.display = 'block';
    scoreResult.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

async function runHookScore() {
    scoreClearError();
    const hook = (scoreHookInput.value || '').trim();
    if (!hook) { scoreShowError('Paste a hook first.'); return; }
    if (hook.length > SCORE_MAX_CHARS) {
        scoreShowError(`That is ${hook.length} characters — the limit is ${SCORE_MAX_CHARS}.`);
        return;
    }

    const name = (scoreNameInput.value || '').trim();
    const email = (scoreEmailInput.value || '').trim();
    scoreNameInput.classList.toggle('invalid', !name);
    scoreEmailInput.classList.toggle('invalid', !isValidEmail(email));
    if (!name || !isValidEmail(email)) {
        scoreShowError('Enter your name and a valid email address to see your score.');
        return;
    }

    const original = scoreBtn.innerHTML;
    scoreBtn.disabled = true;
    scoreBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Scoring…';

    try {
        const res = await fetch(`${SCORE_API}/api/public/hook-score`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                hook: hook,
                name: name,
                email: email,
                // Raw boolean: an unticked box must reach the server as false.
                marketing_consent: scoreMarketing.checked === true,
                website: scoreWebsite.value,
                ...SCORE_UTM,
            }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
            scoreShowError(data.detail || 'The hook could not be scored. Please try again.');
            return;
        }
        renderScore(data);
    } catch (_) {
        scoreShowError('Could not reach the scorer. Please try again in a moment.');
    } finally {
        scoreBtn.disabled = false;
        scoreBtn.innerHTML = original;
    }
}

if (scoreHookInput) {
    scoreHookInput.addEventListener('input', updateScoreCounter);
    scoreHookInput.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); runHookScore(); }
    });
}
if (scoreBtn) scoreBtn.addEventListener('click', runHookScore);
updateScoreCounter();
