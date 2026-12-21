/*! Specimen creature: nautilus. Part of Specimen (https://github.com/rohitdevdesigns/specimen), MIT License, Copyright (c) 2026 Rohit Kumar. Loaded by specimen-scan.js. */
(function (S) {
  if (!S) return;
  S.define('nautilus', ({ TAU, rand, lerp, clamp, clamp01, halo, dot, limb, normalAt, frac, hash, skin }) => {
    // Chambered nautilus: a striped spiral shell with a hooded head and a ring of small tentacles
    class Nautilus {
      constructor(r) {
        this.r = r; this.ph = rand(0, TAU);
        this.taxon = 'NAUTILUS';
        this.box = [-1.75, -0.6, 0.85, 1];
        this.end = TAU + Math.PI - 0.25; // the opening faces left, slightly down
        this.cirri = Array.from({ length: 34 }, (_, i) => ({ a: -0.75 + (1.5 * i) / 33, len: rand(0.45, 0.75), off: rand(0, TAU) }));
      }

      // logarithmic spiral: radius grows by k per turn
      spiral(th) { return 0.98 * this.r * Math.exp(0.18 * (th - this.end)); }

      draw(ctx, t) {
        const r = this.r, jet = Math.sin(t * 1.1 + this.ph), cx = 0.1 * r + jet * 0.04 * r, cy = jet * 0.03 * r;
        halo(ctx, cx, cy, 1.8 * r, 'rgba(255,190,140,0.08)');
        ctx.lineCap = 'round';

        // tentacles fanning out of the opening, to the left
        const op = { x: cx - 0.95 * r, y: cy + 0.25 * r };
        ctx.beginPath();
        for (const c of this.cirri) {
          const a = Math.PI + c.a + Math.sin(t * 1.4 + c.off) * 0.06, L = c.len * r;
          ctx.moveTo(op.x, op.y);
          ctx.quadraticCurveTo(op.x + Math.cos(a) * L * 0.5, op.y + Math.sin(a) * L * 0.5 + Math.sin(t * 2 + c.off) * 0.04 * r, op.x + Math.cos(a) * L, op.y + Math.sin(a) * L + 0.1 * r);
        }
        ctx.lineWidth = 0.9; ctx.strokeStyle = 'rgba(255,220,190,0.4)'; ctx.stroke();

        // shell: the outer whorl, drawn as a spiral band
        ctx.beginPath();
        for (let th = (this.end - TAU); th <= this.end; th += 0.05) { const rr = this.spiral(th); ctx.lineTo(cx + Math.cos(th) * rr, cy + Math.sin(th) * rr); }
        for (let th = this.end; th >= (this.end - TAU); th -= 0.05) { const rr = this.spiral(th - TAU); ctx.lineTo(cx + Math.cos(th) * rr, cy + Math.sin(th) * rr); }
        ctx.closePath();
        const gr = ctx.createRadialGradient(cx - 0.2 * r, cy - 0.3 * r, 0, cx, cy, r);
        gr.addColorStop(0, 'rgba(255,240,225,0.4)'); gr.addColorStop(1, 'rgba(230,190,160,0.15)');
        ctx.fillStyle = gr; ctx.fill();
        ctx.shadowColor = 'rgba(255,210,170,0.6)'; ctx.shadowBlur = r * 0.15;
        ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(255,230,210,0.6)'; ctx.stroke(); ctx.shadowBlur = 0;
        skin(ctx, [cx - r, cy - r, cx + r, cy + r], t, { seed: 23, hue: 30, span: 160, dot: '255,235,220', speck: 50, motes: 6, line: 'rgba(255,235,215,0.05)' });

        // tiger stripes curving out from the centre, on the upper half of the shell
        ctx.beginPath();
        for (let i = 0; i < 13; i++) {
          const th0 = (this.end - TAU + 0.3) + i * 0.26;
          if (Math.sin(th0) > 0.35) continue;
          for (let k = 0; k <= 10; k++) {
            const th = th0 + k * 0.035, f = k / 10, rr = lerp(this.spiral(th - TAU), this.spiral(th), f);
            k ? ctx.lineTo(cx + Math.cos(th) * rr, cy + Math.sin(th) * rr) : ctx.moveTo(cx + Math.cos(th) * rr, cy + Math.sin(th) * rr);
          }
        }
        ctx.lineWidth = 0.05 * r; ctx.strokeStyle = 'rgba(190,100,60,0.45)'; ctx.stroke();
        ctx.beginPath(); // fine growth lines following the spiral
        for (const f of [0.18, 0.36, 0.54, 0.72, 0.88]) {
          for (let th = this.end - TAU + 0.2; th <= this.end; th += 0.06) {
            const rr = lerp(this.spiral(th - TAU), this.spiral(th), f);
            th === this.end - TAU + 0.2 ? ctx.moveTo(cx + Math.cos(th) * rr, cy + Math.sin(th) * rr) : ctx.lineTo(cx + Math.cos(th) * rr, cy + Math.sin(th) * rr);
          }
        }
        ctx.lineWidth = 0.4; ctx.strokeStyle = 'rgba(255,235,215,0.16)'; ctx.stroke();
        // mother-of-pearl sheen inside the opening
        halo(ctx, cx - 0.85 * r, cy + 0.22 * r, 0.3 * r, `hsla(${(t * 30) % 360},80%,80%,0.18)`);

        // chambers seen through the shell: septa and the siphuncle, in scanner style
        ctx.beginPath();
        for (let i = 0; i < 16; i++) {
          const th = (this.end - TAU + 0.3) + i * 0.36;
          const a = this.spiral(th - TAU) * 0.98, b = this.spiral(th) * 0.95;
          ctx.moveTo(cx + Math.cos(th) * a, cy + Math.sin(th) * a);
          ctx.quadraticCurveTo(cx + Math.cos(th - 0.25) * (a + b) / 2, cy + Math.sin(th - 0.25) * (a + b) / 2, cx + Math.cos(th) * b, cy + Math.sin(th) * b);
        }
        ctx.lineWidth = 0.6; ctx.strokeStyle = 'rgba(255,235,215,0.25)'; ctx.stroke();
        ctx.beginPath();
        for (let th = (this.end - TAU + 0.3); th <= (this.end - 0.3); th += 0.05) { const rr = (this.spiral(th) + this.spiral(th - TAU)) / 2; ctx.lineTo(cx + Math.cos(th) * rr, cy + Math.sin(th) * rr); }
        ctx.lineWidth = 0.8; ctx.strokeStyle = 'rgba(255,200,160,0.3)'; ctx.stroke();
        dot(ctx, cx, cy, 0.04 * r, 'rgba(255,230,210,0.5)'); // umbilicus

        // hood and pinhole eye at the opening
        ctx.beginPath(); ctx.ellipse(op.x + 0.22 * r, op.y - 0.2 * r, 0.32 * r, 0.24 * r, -0.5, 0, TAU);
        ctx.fillStyle = 'rgba(255,200,170,0.22)'; ctx.fill();
        ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(255,220,195,0.55)'; ctx.stroke();
        ctx.beginPath(); ctx.arc(op.x + 0.08 * r, op.y - 0.02 * r, 0.07 * r, 0, TAU);
        ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(255,235,220,0.7)'; ctx.stroke();
        dot(ctx, op.x + 0.08 * r, op.y - 0.02 * r, 1.4, 'rgba(255,255,255,0.9)');
      }

      anchors(t) {
        const r = this.r, jet = Math.sin(t * 1.1 + this.ph), cx = 0.1 * r + jet * 0.04 * r, cy = jet * 0.03 * r;
        return [
          { x: cx + 0.2 * r, y: cy - 0.85 * r, label: 'SHELL' },
          { x: cx + 0.5 * r, y: cy + 0.3 * r, label: 'SEPTUM' },
          { x: cx - 0.3 * r, y: cy + 0.55 * r, label: 'SIPHUNCLE' },
          { x: cx, y: cy, label: 'UMBILICUS' },
          { x: cx - 0.75 * r, y: cy - 0.05 * r, label: 'HOOD' },
          { x: cx - 0.87 * r, y: cy + 0.22 * r, label: 'PINHOLE-EYE' },
          { x: cx - 1.5 * r, y: cy + 0.35 * r, label: 'CIRRI' },
        ];
      }
    }

    return Nautilus;
  });
})(typeof window !== 'undefined' ? window.Specimen : null);
