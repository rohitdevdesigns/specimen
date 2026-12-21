/*! Specimen creature: lanternfish. Part of Specimen (https://github.com/rohitdevdesigns/specimen), MIT License, Copyright (c) 2026 Rohit Kumar. Loaded by specimen-scan.js. */
(function (S) {
  if (!S) return;
  S.define('lanternfish', ({ TAU, rand, lerp, clamp, clamp01, halo, dot, limb, normalAt, frac, hash, skin }) => {
    // Lanternfish: a small school of big-eyed fish, each dotted with rows of blue-green photophores
    class Lanternfish {
      constructor(r) {
        this.r = r; this.ph = rand(0, TAU);
        this.taxon = 'MYCTOPHIDAE';
        this.box = [-1.5, -1, 1.65, 1.05];
        // the lead fish first, then four behind it in loose formation
        this.school = [
          { x: -0.15, y: 0, s: 1, off: 0 },
          { x: 0.75, y: -0.7, s: 0.6, off: 1.3 },
          { x: 0.95, y: 0.45, s: 0.55, off: 2.1 },
          { x: -1.0, y: -0.75, s: 0.45, off: 3.4 },
          { x: -0.85, y: 0.8, s: 0.5, off: 4.2 },
        ];
      }

      fish(ctx, f, t) {
        const r = this.r * 0.75 * f.s, x0 = (f.x + Math.sin(t * 0.6 + f.off) * 0.06) * this.r, y0 = (f.y + Math.sin(t * 0.8 + f.off) * 0.05) * this.r;
        const wag = Math.sin(t * 3 + f.off) * 0.12, back = f.s < 1 ? 0.6 : 1;
        const Q = (x, y) => [x0 + x * r, y0 + (y + wag * Math.max(0, x - 0.2) * 0.5) * r];
        // tail
        ctx.beginPath(); ctx.moveTo(...Q(0.95, 0));
        ctx.lineTo(...Q(1.3, -0.25)); ctx.quadraticCurveTo(...Q(1.18, 0), ...Q(1.3, 0.25)); ctx.closePath();
        ctx.fillStyle = `rgba(140,190,255,${0.08 * back})`; ctx.fill();
        ctx.lineWidth = 0.9; ctx.strokeStyle = `rgba(180,215,255,${0.45 * back})`; ctx.stroke();
        // body: blunt head, tapering tail
        ctx.beginPath();
        ctx.moveTo(...Q(-0.95, 0));
        ctx.bezierCurveTo(...Q(-0.9, -0.32), ...Q(0.1, -0.33), ...Q(0.95, -0.06));
        ctx.lineTo(...Q(0.95, 0.06));
        ctx.bezierCurveTo(...Q(0.1, 0.3), ...Q(-0.85, 0.3), ...Q(-0.95, 0));
        ctx.fillStyle = `rgba(100,140,210,${0.2 * back})`; ctx.fill();
        ctx.shadowColor = 'rgba(140,200,255,0.6)'; ctx.shadowBlur = r * 0.1;
        ctx.lineWidth = 1; ctx.strokeStyle = `rgba(190,220,255,${0.6 * back})`; ctx.stroke(); ctx.shadowBlur = 0;
        skin(ctx, [x0 - 0.95 * r, y0 - 0.35 * r, x0 + 0.95 * r, y0 + 0.35 * r], t, { seed: 27 + f.off * 10, hue: 190, span: 90, dot: '200,230,255', speck: 18, motes: 3, rim: 0.5 * back, angle: 1.2, gap: r * 0.09 });
        // big eye
        const e = Q(-0.68, -0.06);
        halo(ctx, ...e, 0.16 * r, `rgba(150,220,255,${0.3 * back})`);
        ctx.beginPath(); ctx.arc(...e, 0.11 * r, 0, TAU);
        ctx.lineWidth = 1; ctx.strokeStyle = `rgba(220,240,255,${0.8 * back})`; ctx.stroke();
        dot(ctx, ...e, Math.max(1, 0.04 * r), `rgba(255,255,255,${0.9 * back})`);
        // rows of photophores along belly and flank, flickering in sequence
        for (const [row, yy] of [[0, 0.2], [1, 0.12], [2, 0.02]]) {
          for (let i = 0; i < 9; i++) {
            const x = -0.55 + i * 0.16 - row * 0.05;
            if (x > 0.85) continue;
            const a = 0.3 + 0.7 * Math.max(0, Math.sin(t * 3 - i * 0.6 + f.off + row)) ** 2;
            const p = Q(x, yy - (row === 2 ? 0.02 * i : 0));
            if (a > 0.7) halo(ctx, ...p, 0.07 * r, `rgba(60,255,200,${0.4 * a * back})`);
            dot(ctx, ...p, Math.max(0.8, 0.025 * r), `rgba(120,255,220,${a * back})`);
          }
        }
        return { eye: e, light: Q(0.1, 0.2), tail: Q(1.2, 0), body: Q(0.2, -0.15) };
      }

      draw(ctx, t) {
        halo(ctx, 0, 0, 1.8 * this.r, 'rgba(60,200,180,0.06)');
        for (let i = this.school.length - 1; i >= 0; i--) this.fish(ctx, this.school[i], t);
      }

      anchors(t) {
        const r = this.r, f = this.school[0], x0 = (f.x + Math.sin(t * 0.6) * 0.06) * r, y0 = (f.y + Math.sin(t * 0.8) * 0.05) * r, s = 0.75 * r;
        const f2 = this.school[1], x2 = (f2.x + Math.sin(t * 0.6 + f2.off) * 0.06) * r, y2 = (f2.y + Math.sin(t * 0.8 + f2.off) * 0.05) * r;
        return [
          { x: x0 - 0.68 * s, y: y0 - 0.06 * s, label: 'EYE' },
          { x: x0 + 0.1 * s, y: y0 + 0.2 * s, label: 'PHOTOPHORE' },
          { x: x0 + 1.2 * s, y: y0, label: 'CAUDAL-FIN' },
          { x: x0 + 0.2 * s, y: y0 - 0.15 * s, label: 'LATERAL-LINE' },
          { x: x2, y: y2, label: 'SCHOOL' },
          { x: x0 - 0.9 * s, y: y0, label: 'SNOUT' },
        ];
      }
    }

    return Lanternfish;
  });
})(typeof window !== 'undefined' ? window.Specimen : null);
