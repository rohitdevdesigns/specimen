/*! Specimen creature: beroe. Part of Specimen (https://github.com/rohitdevdesigns/specimen), MIT License, Copyright (c) 2026 Rohit Kumar. Loaded by specimen-scan.js. */
(function (S) {
  if (!S) return;
  S.define('beroe', ({ TAU, rand, lerp, clamp, clamp01, halo, dot, limb, normalAt, frac, hash, skin }) => {
    class Beroe {
      constructor(r) {
        this.r = r; this.ph = rand(0, TAU);
        this.taxon = 'BEROE';
        this.box = [-0.95, -1.45, 0.95, 1.3];
        this.branches = Array.from({ length: 8 }, () => Array.from({ length: 7 }, () => ({ s: rand(0.18, 0.9), side: Math.random() < 0.5 ? -1 : 1, len: rand(0.06, 0.16) })));
      }

      // body outline: rounded top, widening sack, wide mouth at the bottom
      half(s, t) {
        const r = this.r, open = 1 + 0.06 * Math.sin(t * 1.2 + this.ph);
        return r * (0.6 * Math.sqrt(Math.sin(Math.min(1, s * 1.45) * Math.PI / 2)) + 0.12 * s) * (s > 0.7 ? lerp(1, open, (s - 0.7) / 0.3) : 1);
      }
      yAt(s) { return this.r * (-1.3 + s * 2.4); }

      rowPt(i, s, t) {
        const phi = (i / 8) * TAU + t * 0.22;
        return { x: Math.cos(phi) * this.half(s, t) * 0.96, y: this.yAt(s), depth: Math.sin(phi) };
      }

      draw(ctx, t) {
        const r = this.r;
        halo(ctx, 0, 0, r * 2.2, 'rgba(255,150,200,0.08)');

        // sack
        ctx.beginPath();
        for (let i = 0; i <= 40; i++) { const s = i / 40; ctx.lineTo(this.half(s, t), this.yAt(s)); }
        for (let i = 40; i >= 0; i--) { const s = i / 40; ctx.lineTo(-this.half(s, t), this.yAt(s)); }
        ctx.closePath();
        const gr = ctx.createLinearGradient(0, this.yAt(0), 0, this.yAt(1));
        gr.addColorStop(0, 'rgba(255,200,225,0.2)'); gr.addColorStop(1, 'rgba(255,150,200,0.06)');
        ctx.shadowColor = 'rgba(255,170,210,0.5)'; ctx.shadowBlur = r * 0.25;
        ctx.fillStyle = gr; ctx.fill(); ctx.shadowBlur = 0;
        ctx.lineWidth = 1.1; ctx.strokeStyle = 'rgba(255,220,235,0.45)'; ctx.stroke();
        skin(ctx, [-0.75 * r, this.yAt(0), 0.75 * r, this.yAt(1)], t, { seed: 4, hue: 320, dot: '255,220,240', speck: 70, motes: 20, angle: 0 });

        // big gut cavity
        ctx.beginPath();
        for (let i = 4; i <= 40; i++) { const s = i / 40; ctx.lineTo(this.half(s, t) * 0.7, this.yAt(s)); }
        for (let i = 40; i >= 4; i--) { const s = i / 40; ctx.lineTo(-this.half(s, t) * 0.7, this.yAt(s)); }
        ctx.closePath();
        ctx.fillStyle = 'rgba(255,170,210,0.06)'; ctx.fill();
        ctx.lineWidth = 0.6; ctx.strokeStyle = 'rgba(255,200,225,0.18)'; ctx.stroke();

        // branching canals between the comb rows: Beroe's signature network
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const d = this.rowPt(i + 0.5, 0.5, t).depth;
          if (d < -0.2) continue;
          for (let k = 0.12; k < 0.92; k += 0.04) {
            const a = this.rowPt(i + 0.5, k, t), b = this.rowPt(i + 0.5, k + 0.04, t);
            ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
          }
          for (const br of this.branches[i]) {
            const a = this.rowPt(i + 0.5, br.s, t), w = this.half(br.s, t) * br.len * 2;
            ctx.moveTo(a.x, a.y); ctx.lineTo(a.x + br.side * w, a.y + w * 0.6);
            ctx.moveTo(a.x + br.side * w * 0.6, a.y + w * 0.36); ctx.lineTo(a.x + br.side * w * 0.9, a.y + w * 0.1);
          }
        }
        ctx.lineWidth = 0.7; ctx.strokeStyle = 'rgba(255,190,220,0.22)'; ctx.stroke();

        // eight iridescent comb rows
        for (let i = 0; i < 8; i++) {
          const front = this.rowPt(i, 0.5, t).depth > 0 ? 1 : 0.3;
          for (let j = 0; j < 26; j++) {
            const s = 0.06 + j * (0.82 / 25), p = this.rowPt(i, s, t);
            const L = this.half(s, t) * 0.12, beat = Math.max(0, Math.sin(s * 18 - t * 6 + i * 0.7));
            const hue = (((s * 300 + i * 45 - t * 120) % 360) + 360) % 360, a = (0.2 + 0.8 * beat * beat) * front;
            ctx.beginPath(); ctx.moveTo(p.x - L, p.y); ctx.lineTo(p.x + L, p.y);
            ctx.lineWidth = 2; ctx.strokeStyle = `hsla(${hue},100%,68%,${a})`; ctx.stroke();
            if (beat > 0.75 && front === 1) halo(ctx, p.x, p.y, r * 0.08, `hsla(${hue},100%,70%,${0.3 * beat})`);
          }
        }

        // mouth: wide lips with shimmering macrocilia
        const my = this.yAt(1), mw = this.half(1, t);
        ctx.beginPath(); ctx.ellipse(0, my, mw, r * 0.09, 0, 0, TAU);
        ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(255,225,240,0.55)'; ctx.stroke();
        ctx.beginPath();
        for (let i = 0; i < 40; i++) {
          const a = (i / 40) * TAU, x = Math.cos(a) * mw, y = my + Math.sin(a) * r * 0.09;
          ctx.moveTo(x, y); ctx.lineTo(x, y - r * (0.04 + 0.02 * Math.sin(t * 8 + i)));
        }
        ctx.lineWidth = 0.6; ctx.strokeStyle = 'rgba(255,235,245,0.35)'; ctx.stroke();

        // statocyst and polar fields at the top
        const sy = this.yAt(0);
        halo(ctx, 0, sy + 3, r * 0.14, 'rgba(255,240,250,0.4)');
        dot(ctx, 0, sy + 4, 2.4, 'rgba(255,255,255,0.95)');
        for (const side of [-1, 1]) {
          ctx.beginPath(); ctx.ellipse(side * r * 0.1, sy + r * 0.08, r * 0.08, r * 0.025, side * 0.5, 0, TAU);
          ctx.lineWidth = 0.8; ctx.strokeStyle = 'rgba(255,230,240,0.45)'; ctx.stroke();
        }
      }

      anchors(t) {
        const r = this.r;
        let front = 0;
        for (let i = 1; i < 8; i++) if (this.rowPt(i, 0.5, t).depth > this.rowPt(front, 0.5, t).depth) front = i;
        return [
          { x: 0, y: this.yAt(0) + 4, label: 'STATOCYST' },
          { x: r * 0.1, y: this.yAt(0) + r * 0.08, label: 'POLAR-FIELD' },
          { ...this.rowPt(front, 0.4, t), label: 'COMB-ROW' },
          { ...this.rowPt(front + 0.5, 0.62, t), label: 'CANAL' },
          { x: 0, y: this.yAt(0.55), label: 'STOMODEUM' },
          { x: -this.half(1, t), y: this.yAt(1), label: 'LIP' },
          { x: 0, y: this.yAt(1) + r * 0.09, label: 'MOUTH' },
        ];
      }
    }

    return Beroe;
  });
})(typeof window !== 'undefined' ? window.Specimen : null);
