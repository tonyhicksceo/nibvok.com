/* games-preschool.js — ages 2–5.
   Four games: 1:1 counting, colour matching, shape recognition, size comparison.
   All tap-only, no reading required, no timers, no failure states. */
(function () {
  'use strict';
  const { U, D, Game, register } = window.PL;

  const PALETTE = {
    red: '#ef4444', blue: '#3b82f6', yellow: '#facc15', green: '#22c55e',
    purple: '#a855f7', orange: '#f97316', pink: '#ec4899', teal: '#14b8a6',
  };
  const COLOR_NAMES = Object.keys(PALETTE);

  // ============================================================ 1. POP & COUNT
  // Bubbles drift up. Tap each one to pop it. A big numeral tracks the count.
  // Teaches one-to-one correspondence: one tap, one number.
  class PopAndCount extends Game {
    reset() {
      this.round = 1;
      this.bubbles = [];
      this.popped = 0;
      this.roundDone = false;
      this.doneTimer = 0;
      this.spawnRound();
    }

    spawnRound() {
      const n = Math.min(3 + this.round, 10);
      this.target = n;
      this.popped = 0;
      this.roundDone = false;
      this.bubbles = [];
      this.layoutBubbles();
    }

    layoutBubbles() {
      const n = this.target;
      const cols = Math.min(4, Math.ceil(Math.sqrt(n)));
      const rows = Math.ceil(n / cols);
      // play area: below the numeral, above the bottom edge
      const top = 120;
      const bottom = this.h - 30;
      const areaH = Math.max(60, bottom - top);
      const cellW = this.w / cols;
      const cellH = areaH / rows;
      const r = Math.max(18, Math.min(42, Math.min(cellW, cellH) * 0.34));

      this.bubbles = [];
      for (let i = 0; i < n; i++) {
        const col = i % cols;
        const row = Math.floor(i / cols);
        this.bubbles.push({
          x: cellW * (col + 0.5),
          y: top + cellH * (row + 0.5),
          r,
          color: U.pick(COLOR_NAMES),
          phase: Math.random() * Math.PI * 2,
          popped: false,
          popT: 0,
        });
      }
    }

    onResize() { if (this.bubbles && this.bubbles.length) this.layoutBubbles(); }

    onPointerDown(x, y) {
      if (this.roundDone) return;
      for (const b of this.bubbles) {
        if (b.popped) continue;
        if (U.dist(x, y, b.x, b.y) <= b.r + 8) {
          b.popped = true;
          b.popT = 0;
          this.popped++;
          this.addScore(1);
          this.particles.burst(b.x, b.y, PALETTE[b.color], 14, 4);
          break;
        }
      }
      if (this.popped >= this.target && !this.roundDone) {
        this.roundDone = true;
        this.doneTimer = 0;
        this.addScore(5);
      }
    }

    update(dt) {
      for (const b of this.bubbles) {
        b.phase += dt * 1.6;
        if (b.popped) b.popT += dt;
      }
      if (this.roundDone) {
        this.doneTimer += dt;
        if (this.doneTimer > 1.4) {
          this.round++;
          this.spawnRound();
        }
      }
    }

    render() {
      const c = this.ctx;
      c.fillStyle = '#eff6ff';
      c.fillRect(0, 0, this.w, this.h);

      // header: big numeral
      D.text(c, String(this.popped), this.w / 2, 58, {
        size: 62, color: '#1e40af', weight: 800,
      });
      D.text(c, `of ${this.target}`, this.w / 2, 96, { size: 16, color: '#64748b', weight: 600 });

      for (const b of this.bubbles) {
        if (b.popped) {
          // pop ring
          const t = Math.min(1, b.popT / 0.35);
          if (t < 1) {
            c.globalAlpha = 1 - t;
            c.strokeStyle = PALETTE[b.color];
            c.lineWidth = 4;
            D.circle(c, b.x, b.y, b.r * (1 + t * 0.8));
            c.stroke();
            c.globalAlpha = 1;
          }
          continue;
        }
        const wob = Math.sin(b.phase) * 4;
        c.fillStyle = PALETTE[b.color];
        c.globalAlpha = 0.92;
        D.circle(c, b.x, b.y + wob, b.r);
        c.fill();
        c.globalAlpha = 1;
        // highlight
        c.fillStyle = 'rgba(255,255,255,.55)';
        D.circle(c, b.x - b.r * 0.3, b.y + wob - b.r * 0.35, b.r * 0.22);
        c.fill();
      }

      if (this.roundDone) {
        D.text(c, 'Nice!', this.w / 2, this.h - 46, { size: 30, color: '#16a34a', weight: 800 });
      }
      this.particles.draw(c);
    }
  }

  // ============================================================ 2. COLOUR MATCH
  // A big swatch at the top; tap the blob underneath that matches it.
  class ColorMatch extends Game {
    reset() {
      this.streak = 0;
      this.feedback = null;
      this.nextRound();
    }

    nextRound() {
      const names = U.shuffle(COLOR_NAMES).slice(0, 4);
      this.target = names[0];
      this.options = U.shuffle(names).map((name, i) => ({
        name,
        x: 0, y: 0, r: 44,
        index: i,
      }));
      this.feedback = null;
      this.layout();
    }

    layout() {
      const n = this.options.length;
      const gap = this.w / (n + 1);
      this.options.forEach((o, i) => {
        o.x = gap * (i + 1);
        o.y = this.h * 0.66;
      });
    }

    onResize() { if (this.options) this.layout(); }

    onPointerDown(x, y) {
      if (this.feedback) return;
      for (const o of this.options) {
        if (U.dist(x, y, o.x, o.y) <= o.r + 12) {
          if (o.name === this.target) {
            this.addScore(10);
            this.streak++;
            this.particles.burst(o.x, o.y, PALETTE[o.name], 20, 5);
            this.feedback = { ok: true, x: o.x, y: o.y, t: 0 };
          } else {
            this.streak = 0;
            this.feedback = { ok: false, x: o.x, y: o.y, t: 0 };
          }
          return;
        }
      }
    }

    update(dt) {
      if (this.feedback) {
        this.feedback.t += dt;
        if (this.feedback.t > (this.feedback.ok ? 0.55 : 0.4)) this.nextRound();
      }
    }

    render() {
      const c = this.ctx;
      c.fillStyle = '#fefce8';
      c.fillRect(0, 0, this.w, this.h);

      D.text(c, 'Tap the same colour', this.w / 2, 40, { size: 18, color: '#78716c', weight: 600 });

      // target swatch
      const sw = 92;
      c.fillStyle = PALETTE[this.target];
      D.roundRect(c, this.w / 2 - sw / 2, 72, sw, sw, 22);
      c.fill();
      c.strokeStyle = 'rgba(0,0,0,.12)';
      c.lineWidth = 3;
      c.stroke();

      for (const o of this.options) {
        c.fillStyle = PALETTE[o.name];
        D.circle(c, o.x, o.y, o.r);
        c.fill();
        c.strokeStyle = 'rgba(0,0,0,.1)';
        c.lineWidth = 3;
        c.stroke();
      }

      if (this.feedback) {
        const f = this.feedback;
        c.strokeStyle = f.ok ? '#16a34a' : '#dc2626';
        c.lineWidth = 6;
        D.circle(c, f.x, f.y, 52);
        c.stroke();
        D.text(c, f.ok ? '✓' : '✕', f.x, f.y, {
          size: 44, color: f.ok ? '#16a34a' : '#dc2626', weight: 800,
        });
      }

      if (this.streak > 1) {
        D.text(c, `${this.streak} in a row`, this.w / 2, this.h - 28, {
          size: 16, color: '#a16207', weight: 700,
        });
      }
      this.particles.draw(c);
    }
  }

  // ============================================================ 3. SHAPE SORTER
  // An outlined shape at the top; tap the filled match from four options.
  const SHAPES = ['circle', 'square', 'triangle', 'star', 'heart', 'diamond'];

  function drawShape(ctx, kind, x, y, size, fill, stroke) {
    ctx.save();
    ctx.beginPath();
    const s = size;
    if (kind === 'circle') {
      ctx.arc(x, y, s, 0, Math.PI * 2);
    } else if (kind === 'square') {
      ctx.rect(x - s, y - s, s * 2, s * 2);
    } else if (kind === 'triangle') {
      ctx.moveTo(x, y - s);
      ctx.lineTo(x + s, y + s * 0.8);
      ctx.lineTo(x - s, y + s * 0.8);
      ctx.closePath();
    } else if (kind === 'star') {
      let rot = -Math.PI / 2;
      const step = Math.PI / 5;
      ctx.moveTo(x, y - s);
      for (let i = 0; i < 5; i++) {
        ctx.lineTo(x + Math.cos(rot) * s, y + Math.sin(rot) * s);
        rot += step;
        ctx.lineTo(x + Math.cos(rot) * s * 0.45, y + Math.sin(rot) * s * 0.45);
        rot += step;
      }
      ctx.closePath();
    } else if (kind === 'diamond') {
      ctx.moveTo(x, y - s);
      ctx.lineTo(x + s * 0.8, y);
      ctx.lineTo(x, y + s);
      ctx.lineTo(x - s * 0.8, y);
      ctx.closePath();
    } else if (kind === 'heart') {
      ctx.moveTo(x, y + s * 0.75);
      ctx.bezierCurveTo(x - s * 1.4, y - s * 0.3, x - s * 0.5, y - s * 1.1, x, y - s * 0.35);
      ctx.bezierCurveTo(x + s * 0.5, y - s * 1.1, x + s * 1.4, y - s * 0.3, x, y + s * 0.75);
      ctx.closePath();
    }
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 4; ctx.stroke(); }
    ctx.restore();
  }

  class ShapeSorter extends Game {
    reset() {
      this.streak = 0;
      this.feedback = null;
      this.nextRound();
    }

    nextRound() {
      const picks = U.shuffle(SHAPES).slice(0, 4);
      this.target = picks[0];
      this.options = picks.map((kind, i) => ({ kind, x: 0, y: 0, r: 40, index: i }));
      this.feedback = null;
      this.layout();
    }

    layout() {
      const gap = this.w / (this.options.length + 1);
      this.options.forEach((o, i) => {
        o.x = gap * (i + 1);
        o.y = this.h * 0.68;
      });
    }

    onResize() { if (this.options) this.layout(); }

    onPointerDown(x, y) {
      if (this.feedback) return;
      for (const o of this.options) {
        if (U.dist(x, y, o.x, o.y) <= o.r + 16) {
          if (o.kind === this.target) {
            this.addScore(10);
            this.streak++;
            this.particles.burst(o.x, o.y, '#8b5cf6', 20, 5);
            this.feedback = { ok: true, x: o.x, y: o.y, t: 0 };
          } else {
            this.streak = 0;
            this.feedback = { ok: false, x: o.x, y: o.y, t: 0 };
          }
          return;
        }
      }
    }

    update(dt) {
      if (this.feedback) {
        this.feedback.t += dt;
        if (this.feedback.t > (this.feedback.ok ? 0.55 : 0.4)) this.nextRound();
      }
    }

    render() {
      const c = this.ctx;
      c.fillStyle = '#f5f3ff';
      c.fillRect(0, 0, this.w, this.h);

      D.text(c, 'Tap the same shape', this.w / 2, 38, { size: 18, color: '#6d28d9', weight: 600 });

      // outlined target
      drawShape(c, this.target, this.w / 2, 128, 46, null, '#7c3aed');

      for (const o of this.options) {
        drawShape(c, o.kind, o.x, o.y, o.r, '#c4b5fd', '#7c3aed');
      }

      if (this.feedback) {
        const f = this.feedback;
        D.text(c, f.ok ? '✓' : '✕', f.x, f.y, {
          size: 52, color: f.ok ? '#16a34a' : '#dc2626', weight: 800, shadow: true,
        });
      }
      if (this.streak > 1) {
        D.text(c, `${this.streak} in a row`, this.w / 2, this.h - 24, {
          size: 16, color: '#6d28d9', weight: 700,
        });
      }
      this.particles.draw(c);
    }
  }

  // ============================================================ 4. BIG OR SMALL
  // Two creatures; tap the bigger (or smaller) one. Teaches size comparison.
  const CREATURES = ['🐘', '🐭', '🐢', '🐇', '🦒', '🐜', '🐳', '🐟', '🦉', '🐝'];

  class BigOrSmall extends Game {
    reset() {
      this.streak = 0;
      this.feedback = null;
      this.nextRound();
    }

    nextRound() {
      // Same creature at two sizes. Using two different animals would make the
      // question ambiguous (a drawn-large ant is still smaller than a rabbit).
      const emoji = U.pick(CREATURES);
      this.askBig = Math.random() < 0.5;
      const bigFirst = Math.random() < 0.5;
      const big = Math.min(120, this.w * 0.26);
      const small = big * 0.48;
      this.items = [
        { emoji, x: this.w * (bigFirst ? 0.32 : 0.68), y: this.h * 0.55,
          size: bigFirst ? big : small, isBig: bigFirst },
        { emoji, x: this.w * (bigFirst ? 0.68 : 0.32), y: this.h * 0.55,
          size: bigFirst ? small : big, isBig: !bigFirst },
      ];
      this.feedback = null;
    }

    onResize() {
      if (!this.items) return;
      const bigFirst = this.items[0].isBig;
      const big = Math.min(120, this.w * 0.26);
      const small = big * 0.48;
      this.items[0].x = this.w * (bigFirst ? 0.32 : 0.68);
      this.items[1].x = this.w * (bigFirst ? 0.68 : 0.32);
      this.items[0].size = bigFirst ? big : small;
      this.items[1].size = bigFirst ? small : big;
      this.items.forEach((it) => { it.y = this.h * 0.55; });
    }

    onPointerDown(x, y) {
      if (this.feedback) return;
      for (const it of this.items) {
        if (U.dist(x, y, it.x, it.y) <= it.size * 0.75) {
          const correct = it.isBig === this.askBig;
          if (correct) {
            this.addScore(10);
            this.streak++;
            this.particles.burst(it.x, it.y, '#f59e0b', 20, 5);
            this.feedback = { ok: true, x: it.x, y: it.y, t: 0 };
          } else {
            this.streak = 0;
            this.feedback = { ok: false, x: it.x, y: it.y, t: 0 };
          }
          return;
        }
      }
    }

    update(dt) {
      if (this.feedback) {
        this.feedback.t += dt;
        if (this.feedback.t > (this.feedback.ok ? 0.6 : 0.45)) this.nextRound();
      }
    }

    render() {
      const c = this.ctx;
      c.fillStyle = '#fff7ed';
      c.fillRect(0, 0, this.w, this.h);

      D.text(c, this.askBig ? 'Tap the BIGGER one' : 'Tap the SMALLER one',
        this.w / 2, 44, { size: 20, color: '#c2410c', weight: 700 });

      for (const it of this.items) {
        c.font = `${it.size}px system-ui, "Apple Color Emoji", "Segoe UI Emoji", sans-serif`;
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText(it.emoji, it.x, it.y);
      }

      if (this.feedback) {
        const f = this.feedback;
        D.text(c, f.ok ? '✓' : '✕', f.x, f.y - 70, {
          size: 48, color: f.ok ? '#16a34a' : '#dc2626', weight: 800, shadow: true,
        });
      }
      if (this.streak > 1) {
        D.text(c, `${this.streak} in a row`, this.w / 2, this.h - 24, {
          size: 16, color: '#c2410c', weight: 700,
        });
      }
      this.particles.draw(c);
    }
  }

  // ---------------------------------------------------------------- register
  register({
    id: 'pop-count', title: 'Pop & Count', ages: '2–5',
    blurb: 'Tap each bubble to pop it. One tap, one number — the first step in counting.',
    skill: 'Counting · one-to-one', emoji: '🫧', color: '#3b82f6',
  }, (root, meta) => new PopAndCount(root, meta));

  register({
    id: 'color-match', title: 'Colour Match', ages: '2–5',
    blurb: 'A colour appears at the top. Find the same colour below.',
    skill: 'Colour recognition', emoji: '🎨', color: '#ec4899',
  }, (root, meta) => new ColorMatch(root, meta));

  register({
    id: 'shape-sorter', title: 'Shape Sorter', ages: '2–5',
    blurb: 'Match the outline to the filled shape. Six shapes, endless rounds.',
    skill: 'Shape recognition', emoji: '🔷', color: '#8b5cf6',
  }, (root, meta) => new ShapeSorter(root, meta));

  register({
    id: 'big-small', title: 'Big or Small', ages: '2–5',
    blurb: 'The same animal, two sizes. Tap the bigger one — or the smaller.',
    skill: 'Size comparison', emoji: '🐘', color: '#f97316',
  }, (root, meta) => new BigOrSmall(root, meta));
})();
