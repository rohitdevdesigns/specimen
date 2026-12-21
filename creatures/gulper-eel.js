/*! Specimen creature: gulper-eel. Part of Specimen (https://github.com/rohitdevdesigns/specimen), MIT License, Copyright (c) 2026 Rohit Kumar. Loaded by specimen-scan.js. */
(function (S) {
  if (!S) return;
  S.define('gulper-eel', ({ TAU, rand, lerp, clamp, clamp01, halo, dot, limb, normalAt, frac, hash, skin }) => {
    // Gulper eel: an enormous loose mouth on a whip-thin body ending in a glowing tail tip
    class GulperEel {
      constructor(r) {
        this.r = r; this.ph = rand(0, TAU);
        this.taxon = 'EURYPHARYNX';
        this.box = [-1.55, -0.7, 2.35, 1.15];
      }

      gape(t) { const c = (t * 0.25 + this.ph) % 1; return c < 0.6 ? 0.25 : 0.25 + 0.75 * Math.sin(((c - 0.6) / 0.4) * Math.PI); }

      bodyPt(k, t) {
        const r = this.r;
        return { x: (-0.35 + k * 2.5) * r, y: Math.sin(k * 7 - t * 2.4 + this.ph) * 0.18 * r * k + 0.05 * r };
      }

      draw(ctx, t) {
        const r = this.r, gp = this.gape(t);
        ctx.lineCap = 'round';

        // whip-thin body
        const pts = limb(ctx, (k) => this.bodyPt(k, t), 50, (k) => 0.1 * r * (1 - k) ** 1.4 + 0.8, (k) => `rgba(170,200,255,${0.55 - 0.25 * k})`);
        ctx.beginPath();
        for (let i = 2; i < 40; i += 2) { const n = normalAt(pts, i), w = 0.05 * r * (1 - i / 50); ctx.moveTo(pts[i].x + n.x * w, pts[i].y + n.y * w); ctx.lineTo(pts[i].x - n.x * w, pts[i].y - n.y * w); }
        ctx.lineWidth = 0.5; ctx.strokeStyle = 'rgba(170,200,255,0.15)'; ctx.stroke();
        for (let i = 4; i < 48; i += 3) { // lateral line organs pulsing toward the tail
          const n = normalAt(pts, i), a = 0.2 + 0.7 * Math.max(0, Math.sin(t * 3 - i * 0.3)) ** 2;
          dot(ctx, pts[i].x + n.x * 0.025 * r, pts[i].y + n.y * 0.025 * r, 0.9, `rgba(180,215,255,${a})`);
        }
        // glowing tail organ
        const tip = pts[pts.length - 1], tg = 0.6 + 0.4 * Math.sin(t * 3.1);
        halo(ctx, tip.x, tip.y, 0.25 * r, `rgba(255,90,140,${0.45 * tg})`);
        dot(ctx, tip.x, tip.y, 2.6, `rgba(255,200,220,${tg})`);

        // head and the huge mouth: a loose pouch that balloons open
        const hx = -0.4 * r, hy = 0.05 * r;
        const upper = { x: -1.3 * r, y: hy - (0.12 + 0.5 * gp) * r };
        const lower = { x: -1.42 * r, y: hy + (0.1 + 0.5 * gp) * r };
        ctx.beginPath();
        ctx.moveTo(hx, hy - 0.08 * r);
        ctx.quadraticCurveTo(-0.8 * r, upper.y - 0.1 * r * gp, upper.x, upper.y);
        ctx.quadraticCurveTo(-1.5 * r + 0.15 * r * gp, (upper.y + lower.y) / 2, lower.x, lower.y);
        ctx.bezierCurveTo(-1.2 * r, lower.y + (0.3 + 0.35 * gp) * r, -0.7 * r, lower.y + (0.25 + 0.3 * gp) * r, hx, hy + 0.1 * r);
        ctx.closePath();
        ctx.fillStyle = `rgba(110,140,220,${0.12 + 0.08 * gp})`; ctx.fill();
        ctx.shadowColor = 'rgba(150,190,255,0.6)'; ctx.shadowBlur = r * 0.1;
        ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(190,215,255,0.6)'; ctx.stroke();
        skin(ctx, [-1.55 * r, -0.7 * r, -0.35 * r, 1.1 * r], t, { seed: 18, hue: 230, speck: 40, motes: 10, angle: 0.3 });
        ctx.shadowBlur = 0;
        // jaw bones
        ctx.beginPath();
        ctx.moveTo(hx, hy - 0.05 * r); ctx.quadraticCurveTo(-0.85 * r, upper.y + 0.05 * r, upper.x, upper.y);
        ctx.moveTo(hx, hy + 0.06 * r); ctx.quadraticCurveTo(-0.85 * r, lower.y - 0.05 * r, lower.x, lower.y);
        ctx.lineWidth = 1.8; ctx.strokeStyle = 'rgba(220,235,255,0.5)'; ctx.stroke();
        // pouch folds
        ctx.beginPath();
        for (let i = 1; i < 5; i++) {
          const k = i / 5;
          ctx.moveTo(lerp(hx, upper.x, k), lerp(hy - 0.05 * r, upper.y, k) + 0.04 * r);
          ctx.quadraticCurveTo(lerp(hx, lower.x, k) - 0.1 * r * gp, (upper.y + lower.y) / 2 * k + hy * (1 - k), lerp(hx, lower.x, k), lerp(hy + 0.06 * r, lower.y, k) - 0.04 * r);
        }
        ctx.lineWidth = 0.5; ctx.strokeStyle = 'rgba(200,220,255,0.18)'; ctx.stroke();
        // tiny eye right at the snout
        dot(ctx, upper.x + 0.12 * r, upper.y + 0.06 * r, 2, 'rgba(255,255,255,0.9)');
        halo(ctx, upper.x + 0.12 * r, upper.y + 0.06 * r, 0.08 * r, 'rgba(170,220,255,0.35)');
      }

      anchors(t) {
        const r = this.r, gp = this.gape(t), b = this.bodyPt(0.5, t), tip = this.bodyPt(1, t);
        return [
          { x: -1.3 * r, y: 0.05 * r - (0.12 + 0.5 * gp) * r, label: 'UPPER-JAW' },
          { x: -1.42 * r, y: 0.05 * r + (0.1 + 0.5 * gp) * r, label: 'LOWER-JAW' },
          { x: -0.95 * r, y: 0.05 * r + (0.35 + 0.6 * gp) * r, label: 'POUCH' },
          { x: -1.18 * r, y: 0.11 * r - (0.12 + 0.5 * gp) * r, label: 'EYE' },
          { x: b.x, y: b.y, label: 'BODY' },
          { x: tip.x, y: tip.y, label: 'TAIL-ORGAN' },
        ];
      }
    }

    return GulperEel;
  });
})(typeof window !== 'undefined' ? window.Specimen : null);
