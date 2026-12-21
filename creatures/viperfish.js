/*! Specimen creature: viperfish. Part of Specimen (https://github.com/rohitdevdesigns/specimen), MIT License, Copyright (c) 2026 Rohit Kumar. Loaded by specimen-scan.js. */
(function (S) {
  if (!S) return;
  S.define('viperfish', ({ TAU, rand, lerp, clamp, clamp01, halo, dot, limb, normalAt, frac, hash, skin }) => {
    class Viperfish {
      constructor(r) {
        this.r = r; this.ph = rand(0, TAU);
        this.taxon = 'CHAULIODUS';
        this.box = [-1.7, -1.2, 1.8, 0.55];
        this.skin = Array.from({ length: 50 }, () => ({ x: rand(-1.1, 1.2), y: rand(-0.16, 0.14) }));
      }

      // body edges along x (r units): head on the left, tail on the right
      top(x) { return -0.27 * Math.sin(Math.PI * clamp01((x + 1.55) / 2.85)) ** 0.7 - 0.02; }
      bot(x) { return 0.23 * Math.sin(Math.PI * clamp01((x + 1.55) / 2.85)) ** 0.8; }
      bend(x, t) { return Math.sin(t * 1.6 + x * 1.4 + this.ph) * 0.05 * clamp01((x + 0.6) / 2); }

      lurePt(t) {
        const r = this.r, sway = Math.sin(t * 0.9 + this.ph);
        return { x: (-0.35 + sway * 0.05) * r, y: (-0.92 + Math.cos(t * 0.9) * 0.03) * r };
      }

      draw(ctx, t) {
        const r = this.r, jaw = 0.04 * Math.sin(t * 0.7 + this.ph);
        const P = (x, y) => [x * r, (y + this.bend(x, t)) * r];
        const lure = this.lurePt(t), glow = 0.7 + 0.3 * Math.sin(t * 2.6);
        halo(ctx, lure.x, lure.y, r * 0.9, `rgba(120,200,255,${0.12 * glow})`);
        halo(ctx, -0.3 * r, 0, r * 1.8, 'rgba(110,150,255,0.08)');
        ctx.lineCap = 'round';

        // caudal fin
        const tb = P(1.3, -0.01), tw = Math.sin(t * 1.6 + this.ph) * 0.2;
        ctx.beginPath();
        ctx.moveTo(...tb);
        ctx.quadraticCurveTo(tb[0] + 0.25 * r, tb[1] - 0.15 * r, tb[0] + 0.42 * r, tb[1] - (0.3 - tw) * r);
        ctx.lineTo(tb[0] + 0.3 * r, tb[1]);
        ctx.lineTo(tb[0] + 0.42 * r, tb[1] + (0.28 + tw) * r);
        ctx.quadraticCurveTo(tb[0] + 0.25 * r, tb[1] + 0.12 * r, ...tb);
        ctx.fillStyle = 'rgba(130,180,255,0.08)'; ctx.fill();
        ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(180,210,255,0.45)'; ctx.stroke();
        ctx.beginPath(); // fin rays
        for (let i = 0; i < 9; i++) { const k = i / 8; ctx.moveTo(...tb); ctx.lineTo(tb[0] + lerp(0.42, 0.3, Math.sin(Math.PI * k)) * r, tb[1] + lerp(-(0.3 - tw), 0.28 + tw, k) * r); }
        ctx.lineWidth = 0.5; ctx.strokeStyle = 'rgba(190,220,255,0.3)'; ctx.stroke();

        // slim body, rim-lit
        ctx.beginPath();
        ctx.moveTo(...P(-1.55, -0.08));
        for (let x = -1.5; x <= 1.3; x += 0.05) ctx.lineTo(...P(x, this.top(x)));
        for (let x = 1.3; x >= -1.2; x -= 0.05) ctx.lineTo(...P(x, this.bot(x)));
        ctx.lineTo(...P(-1.5, 0.1 + jaw));
        ctx.lineTo(...P(-1.1, 0.0));
        ctx.closePath();
        const gr = ctx.createLinearGradient(0, -0.25 * r, 0, 0.2 * r);
        gr.addColorStop(0, 'rgba(70,110,190,0.2)'); gr.addColorStop(1, 'rgba(120,170,255,0.12)');
        ctx.fillStyle = gr; ctx.fill();
        ctx.shadowColor = 'rgba(130,190,255,0.8)'; ctx.shadowBlur = r * 0.12;
        ctx.lineWidth = 1.3; ctx.strokeStyle = 'rgba(180,215,255,0.6)'; ctx.stroke();
        skin(ctx, [-1.55 * r, -0.3 * r, 1.3 * r, 0.25 * r], t, { seed: 10, hue: 210, dot: '170,210,255', speck: 40, motes: 6, angle: 1.2, gap: r * 0.07 });
        ctx.shadowBlur = 0;
        for (const s of this.skin) dot(ctx, ...P(s.x, s.y), 0.6, 'rgba(180,210,255,0.16)');

        // dorsal ray: a long filament arching forward to a glowing lure
        ctx.beginPath();
        ctx.moveTo(...P(-0.95, this.top(-0.95)));
        ctx.bezierCurveTo(-0.95 * r, -0.75 * r, -0.6 * r, -1.0 * r, lure.x, lure.y);
        ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(190,225,255,0.5)'; ctx.stroke();
        halo(ctx, lure.x, lure.y, r * 0.18, `rgba(180,235,255,${0.6 * glow})`);
        dot(ctx, lure.x, lure.y, 2.4, 'rgba(255,255,255,1)');

        // fins: pectoral and small adipose
        ctx.beginPath();
        const pf = P(-0.85, 0.1);
        for (let i = 0; i < 5; i++) { const a = 0.4 + i * 0.12 + Math.sin(t * 2) * 0.08; ctx.moveTo(...pf); ctx.lineTo(pf[0] + Math.cos(a) * 0.35 * r, pf[1] + Math.sin(a) * 0.35 * r); }
        const af = P(0.95, this.top(0.95));
        ctx.moveTo(...af); ctx.lineTo(af[0] + 0.12 * r, af[1] - 0.08 * r); ctx.lineTo(af[0] + 0.2 * r, af[1]);
        ctx.lineWidth = 0.7; ctx.strokeStyle = 'rgba(180,215,255,0.35)'; ctx.stroke();

        // fangs: so long the lower ones reach past the eye when the mouth is shut
        const fang = (x0, y0, x1, y1, w) => {
          ctx.beginPath();
          ctx.moveTo(x0 * r - w, y0 * r); ctx.quadraticCurveTo((x0 + x1) / 2 * r - 0.04 * r, (y0 + y1) / 2 * r, x1 * r, y1 * r); ctx.lineTo(x0 * r + w, y0 * r);
          ctx.fillStyle = 'rgba(240,250,255,0.85)'; ctx.fill();
        };
        fang(-1.47, 0.12 + jaw, -1.36, -0.46, 0.035 * r);
        fang(-1.34, 0.09 + jaw, -1.22, -0.34, 0.028 * r);
        fang(-1.52, -0.08, -1.46, 0.28, 0.03 * r);
        fang(-1.37, -0.05, -1.33, 0.2, 0.022 * r);
        for (let i = 0; i < 6; i++) fang(-1.25 + i * 0.03, 0.03, -1.24 + i * 0.03, 0.08, 0.8);

        // eye
        const eye = P(-1.18, -0.1);
        halo(ctx, ...eye, 0.13 * r, 'rgba(150,220,255,0.35)');
        ctx.beginPath(); ctx.arc(...eye, 0.07 * r, 0, TAU);
        ctx.lineWidth = 1.1; ctx.strokeStyle = 'rgba(210,240,255,0.75)'; ctx.stroke();
        dot(ctx, ...eye, 1.8, 'rgba(255,255,255,0.95)');
        dot(ctx, ...P(-1.1, -0.04), 1.6, `rgba(120,200,255,${0.5 + 0.4 * glow})`); // light organ behind the eye

        // two rows of belly photophores, lit in a travelling wave
        for (const [row, dy] of [[0, -0.03], [1, -0.08]]) {
          for (let i = 0; i < 26; i++) {
            const x = -1.05 + i * 0.09;
            if (x > 1.2) break;
            const a = 0.25 + 0.75 * Math.max(0, Math.sin(t * 3.2 - i * 0.45 - row)) ** 2;
            dot(ctx, ...P(x, this.bot(x) + dy), 1.3, `rgba(110,190,255,${a})`);
          }
        }
      }

      anchors(t) {
        const r = this.r, l = this.lurePt(t), b = (x, y) => ({ x: x * r, y: (y + this.bend(x, t)) * r });
        return [
          { ...b(-1.37, -0.42), label: 'FANG' },
          { ...b(-1.18, -0.1), label: 'EYE' },
          { x: l.x, y: l.y, label: 'LURE' },
          { x: -0.75 * r, y: -0.82 * r, label: 'DORSAL-RAY' },
          { ...b(0.2, this.bot(0.2) - 0.03), label: 'PHOTOPHORE' },
          { ...b(-0.7, 0.28), label: 'PECTORAL-FIN' },
          { ...b(1.65, -0.02), label: 'CAUDAL-FIN' },
          { ...b(0.5, -0.05), label: 'LATERAL-LINE' },
        ];
      }
    }

    return Viperfish;
  });
})(typeof window !== 'undefined' ? window.Specimen : null);
