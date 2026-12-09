// NIBVOK — The 12 Hook Frameworks (frontend).
// Companion to pages/hook-frameworks.html.
//
// The framework entries and their corpus examples are SERVER-RENDERED into the HTML at
// build time (scripts/build_hook_frameworks_page.py, from
// app.services.hook_rewrite.framework_library_html) so a crawler sees the real content
// without executing JavaScript. This file therefore does NOT fetch or build the list —
// it only filters it client-side and adds a copy button.

const filterInput = document.getElementById('fwFilter');
const countLabel = document.getElementById('fwCount');
const sections = Array.from(document.querySelectorAll('.ox-fw'));

/* ---------- filter ---------- */

function applyFilter() {
    const term = (filterInput.value || '').trim().toLowerCase();
    let shown = 0;

    sections.forEach((section) => {
        const matches = !term || section.textContent.toLowerCase().includes(term);
        section.classList.toggle('hidden', !matches);
        if (matches) shown += 1;
    });

    countLabel.textContent = term
        ? `${shown} of ${sections.length} frameworks match “${term}”`
        : `Showing all ${sections.length} frameworks`;
}

filterInput.addEventListener('input', applyFilter);

/* ---------- copy ---------- */

// Copies a framework's example hooks, so a writer can paste them into a doc. Delegated:
// the sections are static, so one listener covers all of them.
document.addEventListener('click', async (e) => {
    const btn = e.target.closest('.ox-fw-copy');
    if (!btn) return;
    const section = btn.closest('.ox-fw');
    if (!section) return;

    const quotes = Array.from(section.querySelectorAll('.ox-fw-examples q'))
        .map((q) => q.textContent.trim())
        .join('\n');

    try {
        await navigator.clipboard.writeText(quotes);
        btn.innerHTML = '<i class="fas fa-check"></i> Copied';
    } catch (err) {
        btn.innerHTML = '<i class="fas fa-check"></i> Select manually';
    }
    setTimeout(() => { btn.innerHTML = '<i class="fas fa-copy"></i> Copy examples'; }, 2000);
});

applyFilter();
