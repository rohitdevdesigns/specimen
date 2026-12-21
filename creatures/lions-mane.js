/*! Specimen creature: lions-mane. Part of Specimen (https://github.com/rohitdevdesigns/specimen), MIT License, Copyright (c) 2026 Rohit Kumar. Loaded by specimen-scan.js. */
(function (S) {
  if (!S) return;
  S.define('lions-mane', ({ TAU, rand, lerp, clamp, clamp01, halo, dot, limb, normalAt, frac, hash, skin }) => {
    // Lion's mane: eight-lobed amber bell over a huge mass of hair-like tentacles
    class LionsMane {
      constructor(r) {
        this.r = r; this.ph = rand(0, TAU);
        this.taxon = 'CYANEA';
        this.box = [-1.6, -1.05, 1.55, 3.3];
        this.hair = [];
        for (let c = 0; c < 8; c++) for (let j = 0; j < 16; j++) this.hair.push({ u: -0.86 + (c / 7) * 1.72 + rand(-0.06, 0.06), len: rand(2.4, 3.3), off: rand(0, TAU), c });
        this.frills = Array.from({ length: 6 }, (_, i) => ({ u: -0.32 + (0.64 * i) / 5, len: rand(1, 1.4), off: rand(0, TAU) }));
      }

      geo(t) {
        const p = Math.sin(t * 1 + this.ph), r = this.r;
        return { p, rx: r * 1.15 * (1 + 0.06 * p), ry: r * 0.75 * (1 - 0.07 * p), y0: -0.15 * r };
      }

      hairPt(h, k, t, g) {
        const r = this.r;
        return { x: h.u * g.rx * 0.85 + Math.sin(t * 0.9 + h.off + k * 2.2) * k * r * 0.35 + Math.sin(t * 0.4 + h.c) * k * k * r * 0.3, y: g.y0 + r * 0.12 + k * h.len * r };
      }

      draw(ctx, t) {
        const r = this.r, g = this.geo(t), { rx, ry, y0 } = g;
        halo(ctx, 0, y0, 2.4 * r, 'rgba(255,150,60,0.09)');
        ctx.lineCap = 'round';

        // the mane: eight clusters of long fine hair
        for (let c = 0; c < 8; c++) {
          ctx.beginPath();
          for (const h of this.hair) {
            if (h.c !== c) continue;
            for (let i = 0; i <= 22; i++) { const p = this.hairPt(h, i / 22, t, g); i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); }
          }
          ctx.lineWidth = 0.5; ctx.strokeStyle = `rgba(255,${190 + c * 6},140,0.22)`; ctx.stroke();
        }

        for (let i = 0; i < this.hair.length; i += 3) { // stinging cells catching the light
          const h = this.hair[i], k = frac(hash(i, 5) + t * 0.05), q = this.hairPt(h, k, t, g);
          dot(ctx, q.x, q.y, 0.9, `rgba(255,235,190,${0.2 + 0.5 * Math.max(0, Math.sin(t * 3 + i))})`);
        }

        // folded oral curtains
        for (const f of this.frills) {
          const pts = limb(ctx, (k) => ({ x: f.u * rx * 0.5 + Math.sin(t * 1.1 + f.off + k * 4) * k * r * 0.18, y: y0 + r * 0.1 + k * f.len * r }), 20,
            (k) => (1 - k) * r * 0.09 + 1, (k) => `rgba(255,170,110,${0.4 - 0.25 * k})`);
          ctx.beginPath();
          for (let i = 1; i < pts.length; i += 2) {
            const n = normalAt(pts, i), w = r * 0.07 * (1 - i / pts.length) * (0.6 + 0.4 * Math.sin(i + t * 3));
            ctx.moveTo(pts[i].x - n.x * w, pts[i].y - n.y * w); ctx.quadraticCurveTo(pts[i].x, pts[i].y + w, pts[i].x + n.x * w, pts[i].y + n.y * w);
          }
          ctx.lineWidth = 0.7; ctx.strokeStyle = 'rgba(255,200,150,0.25)'; ctx.stroke();
        }

        // bell with eight deep lobes
        ctx.beginPath();
        ctx.ellipse(0, y0, rx, ry, 0, Math.PI, 0);
        for (let i = 0; i < 8; i++) {
          const x1 = rx - (2 * rx * i) / 8, x2 = rx - (2 * rx * (i + 1)) / 8;
          ctx.bezierCurveTo(x1, y0 + r * 0.22, x2, y0 + r * 0.22, x2, y0);
        }
        ctx.closePath();
        const gr = ctx.createRadialGradient(0, y0 - ry * 0.5, 0, 0, y0 - ry * 0.3, rx);
        gr.addColorStop(0, 'rgba(255,210,140,0.45)'); gr.addColorStop(0.6, 'rgba(255,140,60,0.25)'); gr.addColorStop(1, 'rgba(200,70,30,0.1)');
        ctx.shadowColor = 'rgba(255,150,70,0.6)'; ctx.shadowBlur = r * 0.3;
        ctx.fillStyle = gr; ctx.fill(); ctx.shadowBlur = 0;
        ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(255,210,160,0.5)'; ctx.stroke();
        skin(ctx, [-rx, y0 - ry, rx, y0 + 0.22 * r], t, { seed: 13, hue: 35, span: 50, dot: '255,220,180', speck: 80, motes: 16, angle: 1.57 });
        // star-shaped pattern of radiating lines on top
        ctx.beginPath();
        for (let i = 0; i < 16; i++) {
          const u = -0.94 + (1.88 * i) / 15;
          ctx.moveTo(0, y0 - ry * 0.85); ctx.quadraticCurveTo(u * rx * 0.6, y0 - ry * 0.7, u * rx * 0.95, y0);
        }
        ctx.lineWidth = 0.6; ctx.strokeStyle = 'rgba(255,220,180,0.22)'; ctx.stroke();
      }

      anchors(t) {
        const r = this.r, g = this.geo(t), { rx, ry, y0 } = g;
        return [
          { x: 0, y: y0 - ry * 0.8, label: 'EXUMBRELLA' },
          { x: -rx * 0.75 + rx / 8, y: y0 + r * 0.16, label: 'LOBE' },
          { x: this.frills[3].u * rx * 0.5, y: y0 + r * 0.6, label: 'ORAL-CURTAIN' },
          { ...this.hairPt(this.hair[20], 0.55, t, g), label: 'TENTACLE' },
          { ...this.hairPt(this.hair[100], 0.85, t, g), label: 'NEMATOCYST' },
          { x: rx * 0.5, y: y0 - ry * 0.55, label: 'MESOGLEA' },
        ];
      }
    }

    return LionsMane;
  });
})(typeof window !== 'undefined' ? window.Specimen : null);
