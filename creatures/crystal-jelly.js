/*! Specimen creature: crystal-jelly. Part of Specimen (https://github.com/rohitdevdesigns/specimen), MIT License, Copyright (c) 2026 Rohit Kumar. Loaded by specimen-scan.js. */
(function (S) {
  if (!S) return;
  S.define('crystal-jelly', ({ TAU, rand, lerp, clamp, clamp01, halo, dot, limb, normalAt, frac, hash, skin }) => {
    // Crystal jelly: glass-clear bell, a hundred straight canals, green points of light round the rim
    class CrystalJelly {
      constructor(r) {
        this.r = r; this.ph = rand(0, TAU);
        this.taxon = 'AEQUOREA';
        this.box = [-1.5, -0.9, 1.5, 2.4];
        this.tent = Array.from({ length: 64 }, (_, i) => ({ u: -0.98 + (1.96 * i) / 63, len: rand(1.6, 2.3), off: rand(0, TAU) }));
        this.green = Array.from({ length: 40 }, (_, i) => ({ u: -0.97 + (1.94 * i) / 39, f: rand(0, TAU) }));
      }

      geo(t) {
        const p = Math.sin(t * 1.4 + this.ph), r = this.r;
        return { p, rx: r * 1.3 * (1 + 0.06 * p), ry: r * 0.72 * (1 - 0.08 * p), y0: 0 };
      }

      tentPt(tn, k, t, g) {
        const r = this.r;
        return { x: tn.u * g.rx * 0.97 + Math.sin(t * 1.3 + tn.off + k * 2.5) * k * r * 0.18, y: g.y0 + r * 0.04 + k * tn.len * r };
      }

      draw(ctx, t) {
        const r = this.r, g = this.geo(t), { rx, ry, y0 } = g;
        halo(ctx, 0, -0.3 * r, 2.2 * r, 'rgba(150,200,255,0.08)');
        ctx.lineCap = 'round';

        // long, very fine tentacles
        ctx.beginPath();
        for (const tn of this.tent) for (let i = 0; i <= 18; i++) { const p = this.tentPt(tn, i / 18, t, g); i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); }
        ctx.lineWidth = 0.45; ctx.strokeStyle = 'rgba(200,225,255,0.26)'; ctx.stroke();
        for (let j = 0; j < this.tent.length; j += 2) for (const k of [0.25, 0.5, 0.75, 0.95]) { // nematocyst beads
          const q = this.tentPt(this.tent[j], k, t, g); dot(ctx, q.x, q.y, 0.7, 'rgba(215,240,255,0.4)');
        }

        // short mouth tube
        ctx.beginPath(); ctx.ellipse(0, y0 + r * 0.1, r * 0.12, r * 0.22, 0, 0, TAU);
        ctx.fillStyle = 'rgba(220,240,255,0.12)'; ctx.fill();
        ctx.lineWidth = 0.8; ctx.strokeStyle = 'rgba(220,240,255,0.35)'; ctx.stroke();

        // glass bell: mostly outline, very little fill
        ctx.beginPath(); ctx.ellipse(0, y0, rx, ry, 0, Math.PI, 0); ctx.closePath();
        const gr = ctx.createRadialGradient(0, y0 - ry * 0.7, 0, 0, y0 - ry * 0.4, rx);
        gr.addColorStop(0, 'rgba(230,245,255,0.2)'); gr.addColorStop(1, 'rgba(150,190,255,0.04)');
        ctx.fillStyle = gr; ctx.fill();
        ctx.shadowColor = 'rgba(190,225,255,0.7)'; ctx.shadowBlur = r * 0.15;
        ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(225,240,255,0.6)'; ctx.stroke();
        skin(ctx, [-rx, y0 - ry, rx, y0], t, { seed: 12, hue: 150, dot: '220,255,235', speck: 70, motes: 16, angle: 1.57, line: 'rgba(220,240,255,0.05)' });
        ctx.shadowBlur = 0;

        // a hundred straight radial canals: its signature
        ctx.beginPath();
        for (let i = 0; i < 100; i++) {
          const u = -0.99 + (1.98 * i) / 99;
          ctx.moveTo(u * rx * 0.25, y0 - ry * 0.75 * Math.sqrt(1 - u * u * 0.06)); ctx.lineTo(u * rx * 0.99, y0);
        }
        ctx.lineWidth = 0.4; ctx.strokeStyle = 'rgba(215,235,255,0.28)'; ctx.stroke();
        ctx.beginPath(); ctx.ellipse(0, y0 - ry * 0.74, rx * 0.25, ry * 0.08, 0, 0, TAU);
        ctx.lineWidth = 0.8; ctx.strokeStyle = 'rgba(220,240,255,0.35)'; ctx.stroke();

        // green fluorescent points around the rim
        for (const p of this.green) {
          const a = 0.45 + 0.55 * Math.max(0, Math.sin(t * 2.2 + p.f)) ** 2, x = p.u * rx * 0.99, y = y0;
          halo(ctx, x, y, r * 0.07, `rgba(80,255,140,${0.35 * a})`);
          dot(ctx, x, y, 1.6, `rgba(170,255,190,${a})`);
        }
      }

      anchors(t) {
        const r = this.r, g = this.geo(t), { rx, ry, y0 } = g;
        return [
          { x: 0, y: y0 - ry * 0.9, label: 'MESOGLEA' },
          { x: rx * 0.55, y: y0 - ry * 0.35, label: 'RADIAL-CANAL' },
          { x: -rx * 0.75, y: y0, label: 'PHOTOCYTE' },
          { x: 0, y: y0 + r * 0.28, label: 'MANUBRIUM' },
          { ...this.tentPt(this.tent[48], 0.6, t, g), label: 'TENTACLE' },
          { x: rx * 0.98, y: y0, label: 'RING-CANAL' },
        ];
      }
    }

    return CrystalJelly;
  });
})(typeof window !== 'undefined' ? window.Specimen : null);
