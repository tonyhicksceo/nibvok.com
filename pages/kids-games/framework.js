/* framework.js — tiny canvas game framework, no dependencies.
   Every game gets: a sized canvas, a fixed-step update, pointer + keyboard input,
   and a small set of drawing helpers. Nothing here touches the network. */
(function (global) {
  'use strict';

  // ---------------------------------------------------------------- utilities
  const U = {
    rand: (a, b) => a + Math.random() * (b - a),
    randInt: (a, b) => Math.floor(a + Math.random() * (b - a + 1)),
    pick: (arr) => arr[Math.floor(Math.random() * arr.length)],
    shuffle(arr) {
      const a = arr.slice();
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    },
    clamp: (v, lo, hi) => Math.max(lo, Math.min(hi, v)),
    lerp: (a, b, t) => a + (b - a) * t,
    dist: (x1, y1, x2, y2) => Math.hypot(x2 - x1, y2 - y1),
    // distance from point to axis-aligned rect (0 if inside)
    distToRect(px, py, r) {
      const dx = Math.max(r.x - px, 0, px - (r.x + r.w));
      const dy = Math.max(r.y - py, 0, py - (r.y + r.h));
      return Math.hypot(dx, dy);
    },
    inRect(px, py, r) {
      return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
    },
  };

  // ---------------------------------------------------------------- drawing
  const D = {
    roundRect(ctx, x, y, w, h, r) {
      const rr = Math.min(r, w / 2, h / 2);
      ctx.beginPath();
      ctx.moveTo(x + rr, y);
      ctx.arcTo(x + w, y, x + w, y + h, rr);
      ctx.arcTo(x + w, y + h, x, y + h, rr);
      ctx.arcTo(x, y + h, x, y, rr);
      ctx.arcTo(x, y, x + w, y, rr);
      ctx.closePath();
    },
    circle(ctx, x, y, r) {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.closePath();
    },
    text(ctx, str, x, y, opts) {
      const o = opts || {};
      ctx.save();
      ctx.font = `${o.weight || 700} ${o.size || 20}px ${o.font || 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif'}`;
      ctx.textAlign = o.align || 'center';
      ctx.textBaseline = o.baseline || 'middle';
      if (o.shadow) {
        ctx.fillStyle = 'rgba(0,0,0,.25)';
        ctx.fillText(str, x + 1.5, y + 1.5);
      }
      ctx.fillStyle = o.color || '#111';
      ctx.fillText(str, x, y);
      ctx.restore();
    },
    star(ctx, cx, cy, spikes, outer, inner) {
      let rot = -Math.PI / 2;
      const step = Math.PI / spikes;
      ctx.beginPath();
      ctx.moveTo(cx, cy - outer);
      for (let i = 0; i < spikes; i++) {
        ctx.lineTo(cx + Math.cos(rot) * outer, cy + Math.sin(rot) * outer);
        rot += step;
        ctx.lineTo(cx + Math.cos(rot) * inner, cy + Math.sin(rot) * inner);
        rot += step;
      }
      ctx.closePath();
    },
  };

  // ---------------------------------------------------------------- particles
  class Particles {
    constructor() { this.items = []; }
    burst(x, y, color, count, speed) {
      const n = count || 12;
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2;
        const s = U.rand(0.3, 1) * (speed || 3);
        this.items.push({
          x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 1,
          life: 1, color, size: U.rand(2, 5),
        });
      }
    }
    update(dt) {
      for (let i = this.items.length - 1; i >= 0; i--) {
        const p = this.items[i];
        p.x += p.vx * dt * 60;
        p.y += p.vy * dt * 60;
        p.vy += 0.18 * dt * 60;
        p.life -= dt * 1.6;
        if (p.life <= 0) this.items.splice(i, 1);
      }
    }
    draw(ctx) {
      for (const p of this.items) {
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;
        D.circle(ctx, p.x, p.y, p.size * p.life);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
  }

  // ---------------------------------------------------------------- Game base
  class Game {
    constructor(root, meta) {
      this.root = root;
      this.meta = meta;
      this.canvas = document.createElement('canvas');
      this.canvas.className = 'game-canvas';
      this.ctx = this.canvas.getContext('2d');
      this.particles = new Particles();
      this.pointer = { x: 0, y: 0, down: false, justDown: false, justUp: false };
      this.keys = {};
      this.keysJust = {};
      this.time = 0;
      this.running = false;
      this.score = 0;
      this.best = Number(localStorage.getItem('pl.best.' + meta.id) || 0);
      this._raf = null;
      this._last = 0;
      this._dpr = 1;
      this._bind();
    }

    // ---- lifecycle
    mount() {
      this.root.innerHTML = '';
      const wrap = document.createElement('div');
      wrap.className = 'game-wrap';
      wrap.appendChild(this.canvas);
      this.root.appendChild(wrap);
      this.resize();
      this.reset();
      this.running = true;
      this._last = performance.now();
      const loop = (t) => {
        if (!this.running) return;
        const dt = Math.min(0.05, (t - this._last) / 1000);
        this._last = t;
        this.time += dt;
        this.update(dt);
        this.particles.update(dt);
        this.render();
        this.pointer.justDown = false;
        this.pointer.justUp = false;
        this.keysJust = {};
        this._raf = requestAnimationFrame(loop);
      };
      this._raf = requestAnimationFrame(loop);
    }

    unmount() {
      this.running = false;
      if (this._raf) cancelAnimationFrame(this._raf);
      this._raf = null;
      window.removeEventListener('resize', this._onResize);
    }

    _bind() {
      this._onResize = () => this.resize();
      window.addEventListener('resize', this._onResize);

      const pos = (e) => {
        const r = this.canvas.getBoundingClientRect();
        const src = e.touches ? e.touches[0] : e;
        return {
          x: ((src.clientX - r.left) / r.width) * this.w,
          y: ((src.clientY - r.top) / r.height) * this.h,
        };
      };

      const down = (e) => {
        e.preventDefault();
        const p = pos(e);
        this.pointer.x = p.x; this.pointer.y = p.y;
        this.pointer.down = true; this.pointer.justDown = true;
        if (this.onPointerDown) this.onPointerDown(p.x, p.y);
      };
      const move = (e) => {
        const p = pos(e);
        this.pointer.x = p.x; this.pointer.y = p.y;
        if (this.onPointerMove) this.onPointerMove(p.x, p.y);
      };
      const up = (e) => {
        const p = pos(e.changedTouches ? e.changedTouches[0] : e);
        this.pointer.down = false; this.pointer.justUp = true;
        if (this.onPointerUp) this.onPointerUp(p.x, p.y);
      };

      this.canvas.addEventListener('mousedown', down);
      this.canvas.addEventListener('mousemove', move);
      window.addEventListener('mouseup', up);
      this.canvas.addEventListener('touchstart', down, { passive: false });
      this.canvas.addEventListener('touchmove', (e) => { e.preventDefault(); move(e); }, { passive: false });
      this.canvas.addEventListener('touchend', up);

      window.addEventListener('keydown', (e) => {
        if (!this.running) return;
        this.keys[e.key] = true;
        this.keysJust[e.key] = true;
        if (this.onKey) this.onKey(e.key, e);
        if ([' ', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) e.preventDefault();
      });
      window.addEventListener('keyup', (e) => { this.keys[e.key] = false; });
    }

    resize() {
      const rect = this.canvas.parentElement.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      // logical size: keep a comfortable 4:3-ish playfield, capped
      const w = Math.max(320, Math.min(900, rect.width));
      // taller playfield: games need vertical room, and phones are tall
      const h = Math.max(340, Math.min(660, w * 1.05));
      this.w = w; this.h = h;
      this._dpr = dpr;
      this.canvas.width = Math.round(w * dpr);
      this.canvas.height = Math.round(h * dpr);
      this.canvas.style.width = w + 'px';
      this.canvas.style.height = h + 'px';
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (this.onResize) this.onResize(w, h);
    }

    // ---- scoring
    addScore(n) {
      this.score += n;
      if (this.score > this.best) {
        this.best = this.score;
        localStorage.setItem('pl.best.' + this.meta.id, String(this.best));
      }
    }

    // ---- to be overridden
    reset() {}
    update() {}
    render() {}
  }

  // ---------------------------------------------------------------- registry
  const registry = [];
  function register(meta, factory) {
    registry.push({ meta, factory });
  }
  function all() { return registry.slice(); }
  function byId(id) { return registry.find((g) => g.meta.id === id); }

  global.PL = { U, D, Particles, Game, register, all, byId };
})(window);
