/* games-early.js — ages 6–8.
   Four games: addition, sight words, memory pairs, pattern sequencing. */
(function () {
  'use strict';
  const { U, D, Game, register } = window.PL;

  // ============================================================ 1. NUMBER BONDS
  // A target number and one addend; pick the missing part from four tiles.
  class NumberBonds extends Game {
    reset() {
      this.streak = 0;
      this.feedback = null;
      this.level = 1;
      this.nextRound();
    }

    nextRound() {
      const max = this.level <= 3 ? 10 : this.level <= 6 ? 20 : 30;
      const total = U.randInt(3, max);
      const part = U.randInt(1, total - 1);
      const answer = total - part;

      this.total = total;
      this.part = part;
      this.answer = answer;

      // distractors near the answer, unique, positive
      const opts = new Set([answer]);
      let guard = 0;
      while (opts.size < 4 && guard++ < 100) {
        const d = answer + U.randInt(-4, 4);
        if (d > 0 && d !== answer) opts.add(d);
      }
      while (opts.size < 4) opts.add(U.randInt(1, max));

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
        o.w = Math.min(96, gap * 0.8);
        o.h = 72;
      });
    }

    onResize() { if (this.options) this.layout(); }

    onPointerDown(x, y) {
      if (this.feedback) return;
      for (const o of this.options) {
        const r = { x: o.x - o.w / 2, y: o.y - o.h / 2, w: o.w, h: o.h };
        if (U.inRect(x, y, r)) {
          if (o.v === this.answer) {
            this.addScore(10 + this.level * 2);
            this.streak++;
            if (this.streak % 3 === 0) this.level++;
            this.particles.burst(o.x, o.y, '#22c55e', 20, 5);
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
        if (this.feedback.t > (this.feedback.ok ? 0.6 : 0.5)) this.nextRound();
      }
    }

    render() {
      const c = this.ctx;
      c.fillStyle = '#f0fdf4';
      c.fillRect(0, 0, this.w, this.h);

      D.text(c, `Level ${this.level}`, 16, 22, {
        size: 13, color: '#15803d', weight: 700, align: 'left',
      });

      // the sum, big and readable
      const cy = this.h * 0.34;
      D.text(c, `${this.part} + ? = ${this.total}`, this.w / 2, cy, {
        size: Math.min(56, this.w / 9), color: '#14532d', weight: 800,
      });
      D.text(c, 'What is the missing number?', this.w / 2, cy + 52, {
        size: 16, color: '#4d7c0f', weight: 600,
      });

      for (const o of this.options) {
        const r = { x: o.x - o.w / 2, y: o.y - o.h / 2, w: o.w, h: o.h };
        c.fillStyle = '#ffffff';
        D.roundRect(c, r.x, r.y, r.w, r.h, 14);
        c.fill();
        c.strokeStyle = '#bbf7d0';
        c.lineWidth = 3;
        c.stroke();
        D.text(c, String(o.v), o.x, o.y, { size: 30, color: '#166534', weight: 800 });
      }

      if (this.feedback) {
        const f = this.feedback;
        D.text(c, f.ok ? '✓' : '✕', f.x, f.y - 56, {
          size: 40, color: f.ok ? '#16a34a' : '#dc2626', weight: 800, shadow: true,
        });
      }
      this.particles.draw(c);
    }
  }

  // ============================================================ 2. SIGHT WORDS
  // A word is spoken (speech synthesis, optional) and shown; pick the matching
  // word from four. Builds instant recognition of high-frequency words.
  const SIGHT_WORDS = [
    'the', 'and', 'you', 'that', 'was', 'for', 'are', 'with', 'his', 'they',
    'have', 'this', 'from', 'one', 'had', 'word', 'what', 'were', 'when', 'your',
    'said', 'there', 'each', 'which', 'she', 'how', 'their', 'will', 'other', 'about',
  ];

  class SightWords extends Game {
    reset() {
      this.streak = 0;
      this.feedback = null;
      this.speak = true;
      this.nextRound();
    }

    nextRound() {
      const picks = U.shuffle(SIGHT_WORDS).slice(0, 4);
      this.target = picks[0];
      this.options = U.shuffle(picks).map((w, i) => ({ w, x: 0, y: 0, i }));
      this.feedback = null;
      this.layout();
      this.say(this.target);
    }

    say(word) {
      if (!this.speak || !window.speechSynthesis) return;
      try {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(word);
        u.rate = 0.85;
        u.pitch = 1.1;
        window.speechSynthesis.speak(u);
      } catch (e) { /* speech is a bonus, never required */ }
    }

    layout() {
      const n = this.options.length;
      const gap = this.w / (n + 1);
      this.options.forEach((o, i) => {
        o.x = gap * (i + 1);
        o.y = this.h * 0.68;
        o.bw = Math.min(150, gap * 0.86);   // box width — o.w is the word
        o.bh = 68;
      });
    }

    onResize() { if (this.options) this.layout(); }

    onPointerDown(x, y) {
      // speaker button
      if (U.dist(x, y, this.w - 44, 40) < 26) {
        this.say(this.target);
        return;
      }
      if (this.feedback) return;
      for (const o of this.options) {
        const r = { x: o.x - o.bw / 2, y: o.y - o.bh / 2, w: o.bw, h: o.bh };
        if (U.inRect(x, y, r)) {
          if (o.w === this.target) {
            this.addScore(10);
            this.streak++;
            this.particles.burst(o.x, o.y, '#0ea5e9', 20, 5);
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
        if (this.feedback.t > (this.feedback.ok ? 0.7 : 0.5)) this.nextRound();
      }
    }

    render() {
      const c = this.ctx;
      c.fillStyle = '#f0f9ff';
      c.fillRect(0, 0, this.w, this.h);

      D.text(c, 'Which word do you hear?', this.w / 2, 40, {
        size: 17, color: '#0369a1', weight: 600,
      });

      // speaker button
      c.fillStyle = '#0ea5e9';
      D.circle(c, this.w - 44, 40, 24);
      c.fill();
      D.text(c, '🔊', this.w - 44, 40, { size: 20 });

      // the word, large
      D.text(c, this.target, this.w / 2, this.h * 0.4, {
        size: Math.min(72, this.w / 7), color: '#0c4a6e', weight: 800,
      });

      for (const o of this.options) {
        const r = { x: o.x - o.bw / 2, y: o.y - o.bh / 2, w: o.bw, h: o.bh };
        c.fillStyle = '#ffffff';
        D.roundRect(c, r.x, r.y, r.w, r.h, 14);
        c.fill();
        c.strokeStyle = '#bae6fd';
        c.lineWidth = 3;
        c.stroke();
        const size = Math.min(26, (o.bw - 14) / Math.max(1, o.w.length * 0.62));
        D.text(c, o.w, o.x, o.y, { size, color: '#075985', weight: 700 });
      }

      if (this.feedback) {
        const f = this.feedback;
        D.text(c, f.ok ? '✓' : '✕', f.x, f.y - 52, {
          size: 38, color: f.ok ? '#16a34a' : '#dc2626', weight: 800, shadow: true,
        });
      }
      this.particles.draw(c);
    }
  }

  // ============================================================ 3. MEMORY PAIRS
  // Classic flip-and-match, with a move counter. Trains working memory.
  const PAIR_EMOJI = ['🐶', '🐱', '🦊', '🐼', '🐸', '🦋', '🐙', '🦁'];

  class MemoryPairs extends Game {
    reset() {
      this.pairs = 6;
      this.build();
    }

    build() {
      const chosen = U.shuffle(PAIR_EMOJI).slice(0, this.pairs);
      const deck = U.shuffle(chosen.concat(chosen));
      const cols = 4;
      const rows = Math.ceil(deck.length / cols);
      const pad = 12;
      const boardW = Math.min(this.w - 40, 520);
      const boardH = Math.min(this.h - 120, 420);
      const cw = boardW / cols;
      const ch = boardH / rows;
      const x0 = (this.w - boardW) / 2;
      const y0 = 84;

      this.cards = deck.map((emoji, i) => {
        const col = i % cols;
        const row = Math.floor(i / cols);
        return {
          emoji,
          x: x0 + col * cw + pad / 2,
          y: y0 + row * ch + pad / 2,
          w: cw - pad,
          h: ch - pad,
          faceUp: false,
          matched: false,
          flip: 0,
        };
      });
      this.open = [];
      this.moves = 0;
      this.lock = false;
      this.won = false;
    }

    onResize() { this.build(); }

    onPointerDown(x, y) {
      if (this.lock || this.won) return;
      for (const card of this.cards) {
        if (card.matched || card.faceUp) continue;
        if (U.inRect(x, y, card)) {
          card.faceUp = true;
          this.open.push(card);
          if (this.open.length === 2) {
            this.moves++;
            const [a, b] = this.open;
            if (a.emoji === b.emoji) {
              a.matched = b.matched = true;
              this.addScore(20);
              this.particles.burst(a.x + a.w / 2, a.y + a.h / 2, '#22c55e', 12, 4);
              this.particles.burst(b.x + b.w / 2, b.y + b.h / 2, '#22c55e', 12, 4);
              this.open = [];
              if (this.cards.every((c) => c.matched)) {
                this.won = true;
                this.addScore(Math.max(0, 120 - this.moves * 5));
              }
            } else {
              this.lock = true;
              setTimeout(() => {
                a.faceUp = b.faceUp = false;
                this.open = [];
                this.lock = false;
              }, 700);
            }
          }
          return;
        }
      }
    }

    update(dt) {
      for (const c of this.cards) {
        const target = c.faceUp || c.matched ? 1 : 0;
        c.flip = U.lerp(c.flip, target, Math.min(1, dt * 12));
      }
    }

    render() {
      const c = this.ctx;
      c.fillStyle = '#fdf4ff';
      c.fillRect(0, 0, this.w, this.h);

      D.text(c, `Moves: ${this.moves}`, 16, 26, {
        size: 14, color: '#86198f', weight: 700, align: 'left',
      });

      for (const card of this.cards) {
        const cx = card.x + card.w / 2;
        const cy = card.y + card.h / 2;
        const scaleX = Math.abs(Math.cos(card.flip * Math.PI));
        c.save();
        c.translate(cx, cy);
        c.scale(Math.max(0.02, scaleX), 1);
        c.translate(-cx, -cy);

        if (card.flip > 0.5) {
          c.fillStyle = card.matched ? '#dcfce7' : '#ffffff';
          D.roundRect(c, card.x, card.y, card.w, card.h, 12);
          c.fill();
          c.strokeStyle = card.matched ? '#86efac' : '#e9d5ff';
          c.lineWidth = 3;
          c.stroke();
          c.font = `${Math.min(card.w, card.h) * 0.5}px system-ui, "Apple Color Emoji", "Segoe UI Emoji", sans-serif`;
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          c.fillText(card.emoji, cx, cy);
        } else {
          c.fillStyle = '#c084fc';
          D.roundRect(c, card.x, card.y, card.w, card.h, 12);
          c.fill();
          c.strokeStyle = '#a855f7';
          c.lineWidth = 3;
          c.stroke();
          D.text(c, '?', cx, cy, { size: Math.min(card.w, card.h) * 0.4, color: '#fff', weight: 800 });
        }
        c.restore();
      }

      if (this.won) {
        c.fillStyle = 'rgba(255,255,255,.92)';
        D.roundRect(c, this.w / 2 - 130, this.h / 2 - 56, 260, 112, 18);
        c.fill();
        D.text(c, 'All matched!', this.w / 2, this.h / 2 - 18, {
          size: 26, color: '#16a34a', weight: 800,
        });
        D.text(c, `${this.moves} moves`, this.w / 2, this.h / 2 + 20, {
          size: 16, color: '#4b5563', weight: 600,
        });
      }
      this.particles.draw(c);
    }
  }

  // ============================================================ 4. PATTERN PATH
  // A repeating sequence with one gap; pick what comes next.
  class PatternPath extends Game {
    reset() {
      this.streak = 0;
      this.feedback = null;
      this.level = 1;
      this.nextRound();
    }

    nextRound() {
      const shapes = ['🔴', '🔵', '🟡', '🟢', '🟣', '🟠'];
      const kinds = this.level <= 2 ? 2 : this.level <= 4 ? 3 : 4;
      const pool = U.shuffle(shapes).slice(0, kinds);
      const unit = U.shuffle(pool).slice(0, Math.min(kinds, 3));
      const len = 5;
      const seq = [];
      for (let i = 0; i < len; i++) seq.push(unit[i % unit.length]);

      this.seq = seq;
      this.answer = unit[len % unit.length];

      const opts = new Set([this.answer]);
      while (opts.size < 4) opts.add(U.pick(shapes));
      this.options = U.shuffle([...opts]).map((s, i) => ({ s, x: 0, y: 0, i }));
      this.feedback = null;
      this.layout();
    }

    layout() {
      const n = this.options.length;
      const gap = this.w / (n + 1);
      this.options.forEach((o, i) => {
        o.x = gap * (i + 1);
        o.y = this.h * 0.76;
        o.r = 34;
      });
    }

    onResize() { if (this.options) this.layout(); }

    onPointerDown(x, y) {
      if (this.feedback) return;
      for (const o of this.options) {
        if (U.dist(x, y, o.x, o.y) <= o.r + 14) {
          if (o.s === this.answer) {
            this.addScore(10 + this.level * 2);
            this.streak++;
            if (this.streak % 3 === 0) this.level++;
            this.particles.burst(o.x, o.y, '#f59e0b', 18, 5);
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
        if (this.feedback.t > (this.feedback.ok ? 0.6 : 0.5)) this.nextRound();
      }
    }

    render() {
      const c = this.ctx;
      c.fillStyle = '#fffbeb';
      c.fillRect(0, 0, this.w, this.h);

      D.text(c, 'What comes next?', this.w / 2, 40, {
        size: 18, color: '#b45309', weight: 700,
      });

      // the sequence, ending in a gap
      const n = this.seq.length + 1;
      const gap = Math.min(80, (this.w - 60) / n);
      const startX = this.w / 2 - (gap * (n - 1)) / 2;
      const y = this.h * 0.42;
      const size = Math.min(46, gap * 0.7);

      this.seq.forEach((s, i) => {
        c.font = `${size}px system-ui, "Apple Color Emoji", "Segoe UI Emoji", sans-serif`;
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText(s, startX + i * gap, y);
      });

      // the gap
      const gx = startX + this.seq.length * gap;
      c.setLineDash([6, 6]);
      c.strokeStyle = '#fbbf24';
      c.lineWidth = 3;
      D.circle(c, gx, y, size * 0.52);
      c.stroke();
      c.setLineDash([]);
      D.text(c, '?', gx, y, { size: size * 0.6, color: '#d97706', weight: 800 });

      for (const o of this.options) {
        c.fillStyle = '#ffffff';
        D.circle(c, o.x, o.y, o.r);
        c.fill();
        c.strokeStyle = '#fde68a';
        c.lineWidth = 3;
        c.stroke();
        c.font = `${o.r * 1.15}px system-ui, "Apple Color Emoji", "Segoe UI Emoji", sans-serif`;
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText(o.s, o.x, o.y);
      }

      if (this.feedback) {
        const f = this.feedback;
        D.text(c, f.ok ? '✓' : '✕', f.x, f.y - 52, {
          size: 38, color: f.ok ? '#16a34a' : '#dc2626', weight: 800, shadow: true,
        });
      }
      this.particles.draw(c);
    }
  }

  // ---------------------------------------------------------------- register
  register({
    id: 'number-bonds', title: 'Number Bonds', ages: '6–8',
    blurb: 'A sum with a hole in it. Pick the missing number. Gets harder as you go.',
    skill: 'Addition · number sense', emoji: '➕', color: '#22c55e',
  }, (root, meta) => new NumberBonds(root, meta));

  register({
    id: 'sight-words', title: 'Sight Words', ages: '6–8',
    blurb: 'Hear the word, find it. Thirty high-frequency words, read aloud.',
    skill: 'Reading · word recognition', emoji: '📖', color: '#0ea5e9',
  }, (root, meta) => new SightWords(root, meta));

  register({
    id: 'memory-pairs', title: 'Memory Pairs', ages: '6–8',
    blurb: 'Flip two cards. Remember where they were. Fewer moves, higher score.',
    skill: 'Working memory', emoji: '🃏', color: '#a855f7',
  }, (root, meta) => new MemoryPairs(root, meta));

  register({
    id: 'pattern-path', title: 'Pattern Path', ages: '6–8',
    blurb: 'Find the rule, then pick what comes next in the sequence.',
    skill: 'Patterns · logic', emoji: '🔴', color: '#f59e0b',
  }, (root, meta) => new PatternPath(root, meta));
})();
