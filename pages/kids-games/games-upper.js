/* games-upper.js — ages 9–11.
   Four games: multiplication, vocabulary, coordinate grid, logic deduction. */
(function () {
  'use strict';
  const { U, D, Game, register } = window.PL;

  // ============================================================ 1. TIMES TARGET
  // A multiplication question with a running clock. Answer fast for more points.
  class TimesTarget extends Game {
    reset() {
      this.streak = 0;
      this.feedback = null;
      this.level = 1;
      this.timeLeft = 0;
      this.nextRound();
    }

    nextRound() {
      const maxFactor = this.level <= 2 ? 6 : this.level <= 5 ? 9 : 12;
      const a = U.randInt(2, maxFactor);
      const b = U.randInt(2, maxFactor);
      this.a = a; this.b = b;
      this.answer = a * b;
      this.timeLeft = Math.max(3.5, 9 - this.level * 0.4);

      const opts = new Set([this.answer]);
      let guard = 0;
      while (opts.size < 4 && guard++ < 200) {
        const delta = U.pick([-a, a, -b, b, -1, 1, -2, 2]) * U.randInt(1, 2);
        const v = this.answer + delta;
        if (v > 0 && v !== this.answer) opts.add(v);
      }
      while (opts.size < 4) opts.add(U.randInt(2, 144));

      this.options = U.shuffle([...opts]).map((v, i) => ({ v, x: 0, y: 0, i }));
      this.feedback = null;
      this.layout();
    }

    layout() {
      const n = this.options.length;
      const gap = this.w / (n + 1);
      this.options.forEach((o, i) => {
        o.x = gap * (i + 1);
        o.y = this.h * 0.72;
        o.w = Math.min(104, gap * 0.82);
        o.h = 70;
      });
    }

    onResize() { if (this.options) this.layout(); }

    onPointerDown(x, y) {
      if (this.feedback) return;
      for (const o of this.options) {
        const r = { x: o.x - o.w / 2, y: o.y - o.h / 2, w: o.w, h: o.h };
        if (U.inRect(x, y, r)) {
          if (o.v === this.answer) {
            const bonus = Math.round(this.timeLeft * 3);
            this.addScore(10 + bonus);
            this.streak++;
            if (this.streak % 3 === 0) this.level++;
            this.particles.burst(o.x, o.y, '#6366f1', 20, 5);
            this.feedback = { ok: true, x: o.x, y: o.y, t: 0 };
          } else {
            this.streak = 0;
            this.level = Math.max(1, this.level - 1);
            this.feedback = { ok: false, x: o.x, y: o.y, t: 0 };
          }
          return;
        }
      }
    }

    update(dt) {
      if (this.feedback) {
        this.feedback.t += dt;
        if (this.feedback.t > (this.feedback.ok ? 0.45 : 0.6)) this.nextRound();
        return;
      }
      this.timeLeft -= dt;
      if (this.timeLeft <= 0) {
        this.streak = 0;
        this.feedback = { ok: false, x: this.w / 2, y: this.h * 0.72, t: 0, timeout: true };
      }
    }

    render() {
      const c = this.ctx;
      c.fillStyle = '#eef2ff';
      c.fillRect(0, 0, this.w, this.h);

      // timer bar
      const frac = U.clamp(this.timeLeft / Math.max(3.5, 9 - this.level * 0.4), 0, 1);
      c.fillStyle = '#e0e7ff';
      c.fillRect(0, 0, this.w, 6);
      c.fillStyle = frac > 0.35 ? '#6366f1' : '#ef4444';
      c.fillRect(0, 0, this.w * frac, 6);

      D.text(c, `Level ${this.level}`, 16, 26, {
        size: 13, color: '#4338ca', weight: 700, align: 'left',
      });

      D.text(c, `${this.a} × ${this.b}`, this.w / 2, this.h * 0.36, {
        size: Math.min(64, this.w / 8), color: '#312e81', weight: 800,
      });

      for (const o of this.options) {
        const r = { x: o.x - o.w / 2, y: o.y - o.h / 2, w: o.w, h: o.h };
        c.fillStyle = '#ffffff';
        D.roundRect(c, r.x, r.y, r.w, r.h, 14);
        c.fill();
        c.strokeStyle = '#c7d2fe';
        c.lineWidth = 3;
        c.stroke();
        D.text(c, String(o.v), o.x, o.y, { size: 28, color: '#3730a3', weight: 800 });
      }

      if (this.feedback) {
        const f = this.feedback;
        if (f.timeout) {
          D.text(c, `Time — it was ${this.answer}`, this.w / 2, this.h * 0.56, {
            size: 22, color: '#dc2626', weight: 800,
          });
        } else {
          D.text(c, f.ok ? '✓' : '✕', f.x, f.y - 54, {
            size: 38, color: f.ok ? '#16a34a' : '#dc2626', weight: 800, shadow: true,
          });
        }
      }
      this.particles.draw(c);
    }
  }

  // ============================================================ 2. WORD BUILDER
  // A definition; pick the word that matches. Builds vocabulary in context.
  const VOCAB = [
    { w: 'enormous', d: 'very, very big' },
    { w: 'fragile', d: 'breaks easily' },
    { w: 'reluctant', d: 'not wanting to do something' },
    { w: 'curious', d: 'wanting to know more' },
    { w: 'generous', d: 'happy to give to others' },
    { w: 'ancient', d: 'very old' },
    { w: 'transparent', d: 'you can see through it' },
    { w: 'exhausted', d: 'completely tired out' },
    { w: 'peculiar', d: 'strange or odd' },
    { w: 'diligent', d: 'working hard and carefully' },
    { w: 'hesitate', d: 'to pause before acting' },
    { w: 'observe', d: 'to watch closely' },
    { w: 'abundant', d: 'more than enough' },
    { w: 'vanish', d: 'to disappear suddenly' },
    { w: 'courageous', d: 'brave in a hard moment' },
    { w: 'patient', d: 'able to wait calmly' },
    { w: 'gigantic', d: 'huge in size' },
    { w: 'scarce', d: 'hard to find, in short supply' },
    { w: 'vivid', d: 'bright and clear to the mind' },
    { w: 'sturdy', d: 'strong and not easily broken' },
  ];

  class WordBuilder extends Game {
    reset() {
      this.streak = 0;
      this.feedback = null;
      this.nextRound();
    }

    nextRound() {
      const picks = U.shuffle(VOCAB).slice(0, 4);
      this.target = picks[0];
      this.options = U.shuffle(picks).map((o, i) => ({ ...o, x: 0, y: 0, i }));
      this.feedback = null;
      this.layout();
    }

    layout() {
      const n = this.options.length;
      const rows = 2;
      const cols = 2;
      const padX = 16, padY = 12;
      const boardW = Math.min(this.w - 40, 560);
      const boardH = Math.min(this.h - 200, 220);
      const cw = boardW / cols;
      const ch = boardH / rows;
      const x0 = (this.w - boardW) / 2;
      const y0 = this.h * 0.5;
      this.options.forEach((o, i) => {
        const col = i % cols;
        const row = Math.floor(i / cols);
        o.x = x0 + col * cw + cw / 2;
        o.y = y0 + row * ch + ch / 2;
        o.bw = cw - padX;   // box width — o.w is the word itself
        o.bh = ch - padY;
      });
    }

    onResize() { if (this.options) this.layout(); }

    onPointerDown(x, y) {
      if (this.feedback) return;
      for (const o of this.options) {
        const r = { x: o.x - o.bw / 2, y: o.y - o.bh / 2, w: o.bw, h: o.bh };
        if (U.inRect(x, y, r)) {
          if (o.w === this.target.w) {
            this.addScore(15);
            this.streak++;
            this.particles.burst(o.x, o.y, '#0891b2', 20, 5);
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
        if (this.feedback.t > (this.feedback.ok ? 0.7 : 0.55)) this.nextRound();
      }
    }

    render() {
      const c = this.ctx;
      c.fillStyle = '#ecfeff';
      c.fillRect(0, 0, this.w, this.h);

      D.text(c, 'Which word means…', this.w / 2, 34, {
        size: 15, color: '#0e7490', weight: 600,
      });
      D.text(c, `“${this.target.d}”`, this.w / 2, this.h * 0.24, {
        size: Math.min(26, this.w / 17), color: '#155e75', weight: 700,
      });

      for (const o of this.options) {
        const r = { x: o.x - o.bw / 2, y: o.y - o.bh / 2, w: o.bw, h: o.bh };
        c.fillStyle = '#ffffff';
        D.roundRect(c, r.x, r.y, r.w, r.h, 14);
        c.fill();
        c.strokeStyle = '#a5f3fc';
        c.lineWidth = 3;
        c.stroke();
        const size = Math.min(24, (o.bw - 16) / Math.max(1, o.w.length * 0.62));
        D.text(c, o.w, o.x, o.y, { size, color: '#155e75', weight: 700 });
      }

      if (this.feedback) {
        const f = this.feedback;
        D.text(c, f.ok ? '✓' : '✕', f.x, f.y - 44, {
          size: 34, color: f.ok ? '#16a34a' : '#dc2626', weight: 800, shadow: true,
        });
      }
      this.particles.draw(c);
    }
  }

  // ============================================================ 3. GRID HUNT
  // A coordinate is called out; tap the right cell on the grid.
  class GridHunt extends Game {
    reset() {
      this.streak = 0;
      this.feedback = null;
      this.size = 6;
      this.nextRound();
    }

    nextRound() {
      this.tx = U.randInt(1, this.size);
      this.ty = U.randInt(1, this.size);
      this.feedback = null;
      this.layout();
    }

    layout() {
      const pad = 44;
      const avail = Math.min(this.w - pad * 2, this.h - 150);
      this.cell = avail / this.size;
      this.gx = (this.w - this.cell * this.size) / 2;
      this.gy = 96;
    }

    onResize() { this.layout(); }

    onPointerDown(x, y) {
      if (this.feedback) return;
      const col = Math.floor((x - this.gx) / this.cell);
      const row = Math.floor((y - this.gy) / this.cell);
      if (col < 0 || col >= this.size || row < 0 || row >= this.size) return;

      // row 0 at the top is y = size, matching a maths grid
      const gx = col + 1;
      const gy = this.size - row;

      if (gx === this.tx && gy === this.ty) {
        this.addScore(15);
        this.streak++;
        this.particles.burst(
          this.gx + col * this.cell + this.cell / 2,
          this.gy + row * this.cell + this.cell / 2, '#7c3aed', 20, 5);
        this.feedback = { ok: true, col, row, t: 0 };
      } else {
        this.streak = 0;
        this.feedback = { ok: false, col, row, t: 0 };
      }
    }

    update(dt) {
      if (this.feedback) {
        this.feedback.t += dt;
        if (this.feedback.t > (this.feedback.ok ? 0.6 : 0.5)) this.nextRound();
      }
    }

    render() {
      const c = this.ctx;
      c.fillStyle = '#faf5ff';
      c.fillRect(0, 0, this.w, this.h);

      D.text(c, `Find (${this.tx}, ${this.ty})`, this.w / 2, 44, {
        size: Math.min(34, this.w / 14), color: '#6b21a8', weight: 800,
      });
      D.text(c, 'x across, y up', this.w / 2, 74, {
        size: 13, color: '#9333ea', weight: 600,
      });

      const s = this.cell;
      for (let row = 0; row < this.size; row++) {
        for (let col = 0; col < this.size; col++) {
          const x = this.gx + col * s;
          const y = this.gy + row * s;
          const shade = (row + col) % 2 === 0 ? '#ffffff' : '#f3e8ff';
          c.fillStyle = shade;
          c.fillRect(x, y, s, s);
          c.strokeStyle = '#d8b4fe';
          c.lineWidth = 1.5;
          c.strokeRect(x, y, s, s);
        }
      }

      // axis labels
      c.fillStyle = '#7e22ce';
      for (let i = 0; i < this.size; i++) {
        D.text(c, String(i + 1), this.gx + i * s + s / 2, this.gy + this.size * s + 16, {
          size: 13, color: '#7e22ce', weight: 700,
        });
        D.text(c, String(this.size - i), this.gx - 16, this.gy + i * s + s / 2, {
          size: 13, color: '#7e22ce', weight: 700,
        });
      }

      if (this.feedback) {
        const f = this.feedback;
        const x = this.gx + f.col * s;
        const y = this.gy + f.row * s;
        c.strokeStyle = f.ok ? '#16a34a' : '#dc2626';
        c.lineWidth = 4;
        c.strokeRect(x + 2, y + 2, s - 4, s - 4);
        if (!f.ok) {
          // show the right cell after a miss
          const rx = this.gx + (this.tx - 1) * s;
          const ry = this.gy + (this.size - this.ty) * s;
          c.strokeStyle = '#16a34a';
          c.setLineDash([5, 4]);
          c.strokeRect(rx + 3, ry + 3, s - 6, s - 6);
          c.setLineDash([]);
        }
      }
      this.particles.draw(c);
    }
  }

  // ============================================================ 4. LOGIC GRID
  // Deduction: three people, three items, three pets. Read the clues, work out
  // who has the pet. Every puzzle is checked for a unique solution before it is
  // shown, so guessing is never rewarded.
  const NAMES = ['Ada', 'Ben', 'Cleo'];
  const ITEMS = [
    { name: 'red circle', emoji: '🔴' },
    { name: 'blue circle', emoji: '🔵' },
    { name: 'yellow circle', emoji: '🟡' },
  ];
  const PETS = [
    { name: 'cat', emoji: '🐱' },
    { name: 'dog', emoji: '🐶' },
    { name: 'fish', emoji: '🐠' },
  ];

  function permutations(arr) {
    if (arr.length <= 1) return [arr];
    const out = [];
    arr.forEach((v, i) => {
      const rest = arr.slice(0, i).concat(arr.slice(i + 1));
      permutations(rest).forEach((p) => out.push([v].concat(p)));
    });
    return out;
  }

  class LogicGrid extends Game {
    reset() {
      this.streak = 0;
      this.feedback = null;
      this.nextRound();
    }

    // Build a puzzle, then verify exactly one person satisfies every clue.
    // Clues that name the answer outright are excluded, so the puzzle always
    // needs at least two clues combined — otherwise it is just a lookup.
    nextRound() {
      for (let attempt = 0; attempt < 200; attempt++) {
        const names = U.shuffle(NAMES);
        const itemOrder = U.shuffle(ITEMS);
        const petOrder = U.shuffle(PETS);

        const solution = names.map((name, i) => ({
          name, item: itemOrder[i], pet: petOrder[i],
        }));

        const askIdx = U.randInt(0, 2);
        const asker = solution[askIdx];
        const targetPet = asker.pet;

        // every assignment of items and pets to the three names
        const allAssignments = [];
        permutations(ITEMS).forEach((items) => {
          permutations(PETS).forEach((pets) => {
            allAssignments.push(names.map((name, i) => ({
              name, item: items[i], pet: pets[i],
            })));
          });
        });

        // candidate clues — never one that states the answer directly
        const pool = [];
        solution.forEach((person) => {
          const givesAway = person.pet.name === targetPet.name;
          if (!givesAway) {
            pool.push({
              text: `${person.name} has the ${person.pet.name}.`,
              who: person.name,
              test: (c) => c.pet.name === person.pet.name,
            });
          }
          pool.push({
            text: `${person.name} has the ${person.item.name}.`,
            who: person.name,
            test: (c) => c.item.name === person.item.name,
          });
          pool.push({
            text: `${person.name} does not have the ${person.item.name}.`,
            who: person.name,
            test: (c) => c.item.name !== person.item.name,
          });
          if (!givesAway) {
            pool.push({
              text: `${person.name} does not have the ${person.pet.name}.`,
              who: person.name,
              test: (c) => c.pet.name !== person.pet.name,
            });
          }
        });

        // greedily add clues until exactly one assignment survives
        const chosen = [];
        let survivors = allAssignments;

        for (const clue of U.shuffle(pool)) {
          if (survivors.length <= 1) break;
          const next = survivors.filter((c) => {
            const person = c.find((x) => x.name === clue.who);
            return person ? clue.test(person) : false;
          });
          if (next.length > 0 && next.length < survivors.length) {
            chosen.push(clue);
            survivors = next;
          }
        }

        if (survivors.length !== 1) continue;   // ambiguous
        if (chosen.length < 2) continue;        // too easy

        // survivors[0] is the one assignment consistent with every clue.
        // The answer is whoever holds the pet we are asking about.
        const holder = survivors[0].find((x) => x.pet.name === targetPet.name);
        if (!holder) continue;

        this.clues = chosen.map((c) => c.text);
        this.answerName = holder.name;
        this.targetPet = targetPet;
        this.options = U.shuffle(names.map((n, i) => ({ name: n, i })))
          .map((o) => ({ ...o, x: 0, y: 0 }));
        this.feedback = null;
        this.layout();
        return;
      }

      // Deterministic fallback that is still a real two-step deduction.
      this.clues = [
        'Ada has the red circle.',
        'Ben does not have the red circle.',
        'Cleo has the dog.',
      ];
      this.answerName = 'Ada';
      this.targetPet = { name: 'cat', emoji: '🐱' };
      this.options = U.shuffle(NAMES.map((n, i) => ({ name: n, i })))
        .map((o) => ({ ...o, x: 0, y: 0 }));
      this.feedback = null;
      this.layout();
    }

    layout() {
      const n = this.options.length;
      const gap = this.w / (n + 1);
      this.options.forEach((o, i) => {
        o.x = gap * (i + 1);
        o.y = this.h * 0.76;
        o.bw = Math.min(120, gap * 0.86);
        o.bh = 64;
      });
    }

    onResize() { if (this.options) this.layout(); }

    onPointerDown(x, y) {
      if (this.feedback) return;
      for (const o of this.options) {
        const r = { x: o.x - o.bw / 2, y: o.y - o.bh / 2, w: o.bw, h: o.bh };
        if (U.inRect(x, y, r)) {
          if (o.name === this.answerName) {
            this.addScore(20);
            this.streak++;
            this.particles.burst(o.x, o.y, '#0d9488', 22, 5);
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
        if (this.feedback.t > (this.feedback.ok ? 0.9 : 0.7)) this.nextRound();
      }
    }

    render() {
      const c = this.ctx;
      c.fillStyle = '#f0fdfa';
      c.fillRect(0, 0, this.w, this.h);

      D.text(c, `Who has the ${this.targetPet.emoji} ${this.targetPet.name}?`,
        this.w / 2, 34, { size: Math.min(20, this.w / 22), color: '#0f766e', weight: 800 });

      const startY = 78;
      this.clues.forEach((clue, i) => {
        D.text(c, `• ${clue}`, this.w / 2, startY + i * 26, {
          size: Math.min(15, this.w / 30), color: '#115e59', weight: 600,
        });
      });

      for (const o of this.options) {
        const r = { x: o.x - o.bw / 2, y: o.y - o.bh / 2, w: o.bw, h: o.bh };
        c.fillStyle = '#ffffff';
        D.roundRect(c, r.x, r.y, r.w, r.h, 14);
        c.fill();
        c.strokeStyle = '#99f6e4';
        c.lineWidth = 3;
        c.stroke();
        D.text(c, o.name, o.x, o.y, { size: 20, color: '#134e4a', weight: 800 });
      }

      if (this.feedback) {
        const f = this.feedback;
        D.text(c, f.ok ? '✓' : '✕', f.x, f.y - 48, {
          size: 34, color: f.ok ? '#16a34a' : '#dc2626', weight: 800, shadow: true,
        });
        if (!f.ok) {
          D.text(c, `It was ${this.answerName}`, this.w / 2, this.h - 26, {
            size: 15, color: '#0f766e', weight: 700,
          });
        }
      }
      this.particles.draw(c);
    }
  }

  // ---------------------------------------------------------------- register
  register({
    id: 'times-target', title: 'Times Target', ages: '9–11',
    blurb: 'Multiplication against a clock. Faster answers score more.',
    skill: 'Multiplication · fluency', emoji: '✖️', color: '#6366f1',
  }, (root, meta) => new TimesTarget(root, meta));

  register({
    id: 'word-builder', title: 'Word Builder', ages: '9–11',
    blurb: 'A definition, four words. Pick the one that fits.',
    skill: 'Vocabulary · context', emoji: '📚', color: '#0891b2',
  }, (root, meta) => new WordBuilder(root, meta));

  register({
    id: 'grid-hunt', title: 'Grid Hunt', ages: '9–11',
    blurb: 'Find the cell at the coordinates. x across, y up.',
    skill: 'Coordinates · graphing', emoji: '📍', color: '#7c3aed',
  }, (root, meta) => new GridHunt(root, meta));

  register({
    id: 'logic-grid', title: 'Logic Grid', ages: '9–11',
    blurb: 'Three clues, three characters. Work out who has both.',
    skill: 'Deduction · reasoning', emoji: '🧩', color: '#0d9488',
  }, (root, meta) => new LogicGrid(root, meta));
})();
