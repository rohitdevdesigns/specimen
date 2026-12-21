/*! Specimen creature: glass-octopus. Part of Specimen (https://github.com/rohitdevdesigns/specimen), MIT License, Copyright (c) 2026 Rohit Kumar. Loaded by specimen-scan.js. */
(function (S) {
  if (!S) return;
  S.define('glass-octopus', ({ TAU, rand, lerp, clamp, clamp01, halo, dot, limb, normalAt, frac, hash, skin }) => {
    // Glass octopus: almost invisible, except the eyes, optic nerves and a bright digestive gland
    class GlassOctopus {
      constructor(r) {
        this.r = r; this.ph = rand(0, TAU);
        this.taxon = 'VITRELEDONELLA';
        this.box = [-1.25, -1.45, 1.2, 1.6];
        this.arms = Array.from({ length: 8 }, (_, i) => ({ a: -1.05 + (2.1 * i) / 7, len: rand(1.2, 1.4), off: rand(0, TAU) }));
      }

      open(t) { return 0.8 + 0.2 * Math.sin(t * 1.1 + this.ph); }

      armPt(a, k, t) {
        const r = this.r, ang = a.a * this.open(t) + Math.sin(t * 1.3 + a.off + k * 3) * 0.08;
        return { x: Math.sin(ang) * k * a.len * r, y: 0.15 * r + Math.cos(ang) * k * a.len * r };
      }

      draw(ctx, t) {
        const r = this.r;
        halo(ctx, 0, -0.4 * r, 1.8 * r, 'rgba(180,220,255,0.06)');
        ctx.lineCap = 'round';

        // a ghost of a body: faint outlines only
        const pts = this.arms.map((a) => Array.from({ length: 17 }, (_, i) => this.armPt(a, i / 16, t)));
        ctx.beginPath();
        ctx.moveTo(pts[0][0].x, pts[0][0].y);
        for (let i = 0; i <= 10; i++) ctx.lineTo(pts[0][i].x, pts[0][i].y);
        for (let a = 1; a < 8; a++) { const p0 = pts[a - 1][10], p1 = pts[a][10]; ctx.quadraticCurveTo((p0.x + p1.x) / 2 * 0.9, (p0.y + p1.y) / 2 * 0.92, p1.x, p1.y); }
        for (let i = 10; i >= 0; i--) ctx.lineTo(pts[7][i].x, pts[7][i].y);
        ctx.fillStyle = 'rgba(190,225,255,0.04)'; ctx.fill();
        ctx.lineWidth = 0.6; ctx.strokeStyle = 'rgba(200,230,255,0.22)'; ctx.stroke();
        for (const p of pts) {
          ctx.beginPath(); p.forEach((q, j) => (j ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)));
          ctx.lineWidth = 0.9; ctx.strokeStyle = 'rgba(200,230,255,0.25)'; ctx.stroke();
          for (let j = 2; j < 16; j += 2) dot(ctx, p[j].x, p[j].y, 0.7, 'rgba(220,240,255,0.25)');
        }
        ctx.beginPath(); ctx.ellipse(0, -0.55 * r, 0.48 * r, 0.75 * r * (1 + 0.03 * Math.sin(t * 1.6)), 0, 0, TAU);
        ctx.fillStyle = 'rgba(200,230,255,0.035)'; ctx.fill();
        ctx.shadowColor = 'rgba(200,230,255,0.5)'; ctx.shadowBlur = r * 0.1;
        ctx.lineWidth = 0.8; ctx.strokeStyle = 'rgba(210,235,255,0.3)'; ctx.stroke();
        skin(ctx, [-0.48 * r, -1.33 * r, 0.48 * r, 0.23 * r], t, { seed: 15, hue: 200, speck: 30, motes: 10, rim: 0.25, line: 'rgba(220,240,255,0.05)' });
        ctx.shadowBlur = 0;
        ctx.beginPath(); ctx.ellipse(0, 0.1 * r, 0.32 * r, 0.16 * r, 0, 0, TAU);
        ctx.lineWidth = 0.6; ctx.strokeStyle = 'rgba(210,235,255,0.2)'; ctx.stroke();

        // the parts that show: the spindle-shaped digestive gland
        ctx.beginPath();
        ctx.moveTo(0, -1.05 * r);
        ctx.quadraticCurveTo(0.12 * r, -0.65 * r, 0, -0.25 * r);
        ctx.quadraticCurveTo(-0.12 * r, -0.65 * r, 0, -1.05 * r);
        ctx.fillStyle = 'rgba(255,200,130,0.5)'; ctx.fill();
        halo(ctx, 0, -0.65 * r, 0.25 * r, 'rgba(255,190,120,0.25)');
        ctx.beginPath(); ctx.moveTo(0, -0.25 * r); ctx.quadraticCurveTo(0.05 * r, -0.05 * r, 0, 0.1 * r);
        ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(255,210,160,0.4)'; ctx.stroke();

        // long rectangular eyes and their optic nerves
        for (const side of [-1, 1]) {
          const ex = side * 0.3 * r, ey = 0.05 * r;
          ctx.beginPath(); ctx.moveTo(side * 0.05 * r, -0.05 * r); ctx.quadraticCurveTo(side * 0.15 * r, -0.12 * r, ex, ey - 0.05 * r);
          ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(220,240,255,0.4)'; ctx.stroke();
          ctx.save(); ctx.translate(ex, ey); ctx.rotate(side * 0.25);
          halo(ctx, 0, 0, 0.16 * r, 'rgba(160,220,255,0.3)');
          ctx.beginPath(); ctx.rect(-0.05 * r, -0.1 * r, 0.1 * r, 0.2 * r);
          ctx.fillStyle = 'rgba(40,70,120,0.3)'; ctx.fill();
          ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(210,240,255,0.8)'; ctx.stroke();
          dot(ctx, 0, 0.04 * r, 2, 'rgba(255,255,255,0.95)');
          ctx.restore();
        }
      }

      anchors(t) {
        const r = this.r;
        return [
          { x: 0, y: -0.7 * r, label: 'DIGESTIVE-GLAND' },
          { x: 0.3 * r, y: 0.05 * r, label: 'EYE' },
          { x: -0.15 * r, y: -0.1 * r, label: 'OPTIC-NERVE' },
          { x: -0.4 * r, y: -1.0 * r, label: 'MANTLE' },
          { ...this.armPt(this.arms[6], 0.9, t), label: 'ARM' },
          { ...this.armPt(this.arms[2], 0.55, t), label: 'SUCKER' },
        ];
      }
    }

    return GlassOctopus;
  });
})(typeof window !== 'undefined' ? window.Specimen : null);
