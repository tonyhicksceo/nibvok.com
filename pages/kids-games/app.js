/* app.js — the shell: age-group tabs, game grid, play view, score display. */
(function () {
  'use strict';
  const { all, byId } = window.PL;

  const GROUPS = [
    { id: '2-5', label: 'Ages 2–5', sub: 'Preschool', color: '#3b82f6' },
    { id: '6-8', label: 'Ages 6–8', sub: 'Early elementary', color: '#0ea5e9' },
    { id: '9-11', label: 'Ages 9–11', sub: 'Upper elementary', color: '#6366f1' },
  ];

  const app = document.getElementById('app');
  let current = null;      // running Game instance
  let activeGroup = '2-5';

  // ---------------------------------------------------------------- helpers
  function el(tag, cls, html) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }

  function groupFor(ages) {
    return ages.replace('–', '-');
  }

  // ---------------------------------------------------------------- views
  function renderHome() {
    if (current) { current.unmount(); current = null; }
    document.title = 'Play & Learn — Free Games for Kids';
    app.innerHTML = '';

    const wrap = el('div', 'shell');

    // header
    const head = el('header', 'site-head');
    head.innerHTML = `
      <div class="brand">
        <span class="brand-mark">🎮</span>
        <div>
          <h1>Play &amp; Learn</h1>
          <p>Twelve free games. No ads, no accounts, no tracking.</p>
        </div>
      </div>
    `;
    wrap.appendChild(head);

    // age tabs
    const tabs = el('nav', 'tabs');
    tabs.setAttribute('role', 'tablist');
    GROUPS.forEach((g) => {
      const b = el('button', 'tab' + (g.id === activeGroup ? ' active' : ''));
      b.type = 'button';
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', g.id === activeGroup ? 'true' : 'false');
      b.innerHTML = `<span class="tab-label">${g.label}</span><span class="tab-sub">${g.sub}</span>`;
      b.style.setProperty('--tab-color', g.color);
      b.addEventListener('click', () => {
        activeGroup = g.id;
        renderHome();
      });
      tabs.appendChild(b);
    });
    wrap.appendChild(tabs);

    // game grid
    const grid = el('div', 'card-grid');
    const games = all().filter((g) => groupFor(g.meta.ages) === activeGroup);

    games.forEach(({ meta }) => {
      const card = el('button', 'game-card');
      card.type = 'button';
      card.style.setProperty('--card-color', meta.color);
      card.innerHTML = `
        <div class="card-top">
          <span class="card-emoji" aria-hidden="true">${meta.emoji}</span>
          <span class="card-ages">${meta.ages}</span>
        </div>
        <h2 class="card-title">${meta.title}</h2>
        <p class="card-blurb">${meta.blurb}</p>
        <div class="card-foot">
          <span class="card-skill">${meta.skill}</span>
          <span class="card-best" data-best="${meta.id}"></span>
        </div>
      `;
      const best = Number(localStorage.getItem('pl.best.' + meta.id) || 0);
      if (best > 0) {
        card.querySelector('.card-best').textContent = `Best ${best}`;
      }
      card.addEventListener('click', () => play(meta.id));
      grid.appendChild(card);
    });

    wrap.appendChild(grid);

    // footer
    const foot = el('footer', 'site-foot');
    foot.innerHTML = `
      <p>Everything runs in your browser. Nothing is uploaded, nothing is stored
      beyond your own high scores. Works offline once loaded.</p>
    `;
    wrap.appendChild(foot);

    app.appendChild(wrap);
  }

  function play(id) {
    const entry = byId(id);
    if (!entry) return;
    if (current) { current.unmount(); current = null; }

    const { meta, factory } = entry;
    document.title = `${meta.title} — Play & Learn`;
    app.innerHTML = '';

    const wrap = el('div', 'shell play-shell');

    const bar = el('div', 'play-bar');
    bar.innerHTML = `
      <button class="back-btn" type="button" aria-label="Back to games">←</button>
      <div class="play-title">
        <h1>${meta.title}</h1>
        <p>${meta.skill} · ages ${meta.ages}</p>
      </div>
      <div class="score-box">
        <span class="score-label">Score</span>
        <span class="score-value" id="scoreValue">0</span>
        <span class="score-best" id="scoreBest"></span>
      </div>
    `;
    bar.querySelector('.back-btn').addEventListener('click', renderHome);
    wrap.appendChild(bar);

    const stage = el('div', 'stage');
    stage.id = 'stage';
    wrap.appendChild(stage);

    app.appendChild(wrap);

    current = factory(stage, meta);
    current.mount();

    // live score readout
    const scoreEl = document.getElementById('scoreValue');
    const bestEl = document.getElementById('scoreBest');
    const tick = () => {
      if (!current || !current.running) return;
      scoreEl.textContent = String(current.score);
      bestEl.textContent = current.best > 0 ? `best ${current.best}` : '';
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  // ---------------------------------------------------------------- theme
  // Follow the OS preference. Games draw their own light backgrounds, so the
  // shell is the only thing that needs to switch.
  const mq = window.matchMedia('(prefers-color-scheme: dark)');
  const applyTheme = () => {
    document.documentElement.classList.toggle('dark', mq.matches);
  };
  applyTheme();
  if (mq.addEventListener) mq.addEventListener('change', applyTheme);

  // ---------------------------------------------------------------- boot
  renderHome();

  // keyboard shortcut: Escape returns to the grid
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && current) renderHome();
  });
})();
