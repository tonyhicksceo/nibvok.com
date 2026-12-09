// NIBVOK — Break-even Calculator (frontend).
// Companion to pages/break-even-calculator.html.
//
// Arithmetic happens on the server (app/routes/public_calculators.py), so the
// formula and the plain-English reading come from one place.
//
// One behaviour worth keeping: a business case that CANNOT break even (price at
// or below variable cost) is a 200 with feasible:false, not an error. It gets
// its own visual state rather than an error message, because it is an answer.

const CALC_API = (window.NIBVOK_API_BASE || window.location.origin);
const ENDPOINT = `${CALC_API}/api/public/break-even`;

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
    if (value === null || value === undefined) return '—';
    return `$${Number(value).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function num(value) {
    if (value === null || value === undefined) return '—';
    return Number(value).toLocaleString('en-US');
}

/* ---------- request ---------- */

async function run() {
    clearError();

    const price = document.getElementById('price').value.trim();
    if (price === '') {
        showError('Enter a price per unit first.');
        return;
    }

    const body = { price };
    const variableCost = document.getElementById('variableCost').value.trim();
    const fixedCosts = document.getElementById('fixedCosts').value.trim();
    // Blank means zero cost — an omitted field is clearer than sending "".
    if (variableCost !== '') body.variable_cost_per_unit = variableCost;
    if (fixedCosts !== '') body.fixed_costs = fixedCosts;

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
    const i = data.inputs || {};

    const unitDial = document.querySelector('.ox-big-num');

    if (data.feasible) {
        document.getElementById('infeasibleBox').style.display = 'none';
        unitDial.style.display = '';
        document.getElementById('unitsNum').textContent = num(data.units_to_break_even);
        document.getElementById('summaryHead').textContent =
            `Sell ${num(data.units_to_break_even)} units to cover your costs`;
    } else {
        // No unit count exists for this case; show the reason instead of a
        // meaningless dash where a number should be.
        unitDial.style.display = 'none';
        document.getElementById('infeasibleBox').style.display = 'block';
        document.getElementById('infeasibleText').textContent = data.reading || '';
        document.getElementById('summaryHead').textContent = 'No number of sales will break even';
    }

    document.getElementById('reading').textContent = data.reading || '';

    const rows = [
        ['Price per unit', money(i.price)],
        ['Variable cost per unit', money(i.variable_cost_per_unit)],
        ['Margin per unit (price − variable cost)', money(data.contribution_margin_per_unit)],
        ['Fixed costs to cover', money(i.fixed_costs)],
    ];
    if (data.feasible) {
        rows.push(['Revenue at break-even', money(data.revenue_at_break_even)]);
        rows.push(['Total cost at break-even', money(data.total_cost_at_break_even)]);
    } else {
        rows.push(['Loss on every unit sold', money(data.shortfall_per_unit)]);
    }
    document.getElementById('figureRows').innerHTML = rows
        .map(([label, value]) => `<tr><td>${esc(label)}</td><td>${esc(value)}</td></tr>`)
        .join('');

    document.getElementById('formula').textContent = data.formula || '';

    result.style.display = 'block';
    result.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/* ---------- example ---------- */

function loadExample() {
    document.getElementById('price').value = '29';
    document.getElementById('variableCost').value = '11';
    document.getElementById('fixedCosts').value = '5000';
    run();
}

/* ---------- wiring ---------- */

calcBtn.addEventListener('click', run);
exampleBtn.addEventListener('click', loadExample);

['price', 'variableCost', 'fixedCosts'].forEach((id) => {
    document.getElementById(id).addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); run(); }
    });
});
