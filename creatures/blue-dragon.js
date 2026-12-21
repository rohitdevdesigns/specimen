/*! Specimen creature: blue-dragon. Part of Specimen (https://github.com/rohitdevdesigns/specimen), MIT License, Copyright (c) 2026 Rohit Kumar. Loaded by specimen-scan.js. */
(function (S) {
  if (!S) return;
  S.define('blue-dragon', ({ TAU, rand, lerp, clamp, clamp01, halo, dot, limb, normalAt, frac, hash, skin }) => {
    // Blue dragon: a small blue-and-silver sea slug floating upside down, fanned with finger-like cerata
    class BlueDragon {
      constructor(r) {
        this.r = r; this.ph = rand(0, TAU);
        this.taxon = 'GLAUCUS';
        this.box = [-1.2, -1.1, 1.45, 1.1];
        // three clusters a side, each a fan of fingers
        this.clusters = [];
        for (const side of [-1, 1]) for (const [x, n, len] of [[-0.55, 7, 0.55], [-0.15, 9, 0.7], [0.3, 11, 0.8]]) {
          this.clusters.push({ side, x, n, len, off: rand(0, TAU) });
        }
      }

      spine(k, t) { // k from 0 (head) to 1 (tail tip)
        const r = this.r;
        return { x: (-0.95 + k * 2.3) * r, y: Math.sin(k * 3 - t * 1.4 + this.ph) * 0.06 * r * k };
      }

      draw(ctx, t) {
        const r = this.r;
        halo(ctx, 0, 0, 1.7 * r, 'rgba(60,140,255,0.12)');
        ctx.lineCap = 'round';

        // cerata: fans of fingers, deep blue with pale tips
        for (const c of this.clusters) {
          const base = this.spine((c.x + 0.95) / 2.3, t);
          for (let i = 0; i < c.n; i++) {
            const spread = (i / (c.n - 1) - 0.5) * 2.1 + Math.sin(t * 1.5 + c.off + i * 0.4) * 0.07;
            const a = c.side * (Math.PI / 2 + spread * 0.9);
            const L = c.len * r * (0.6 + 0.4 * Math.sin((i / (c.n - 1)) * Math.PI));
            const root = { x: base.x, y: base.y + c.side * 0.14 * r };
            const tip = { x: root.x + Math.cos(a) * L, y: root.y + Math.sin(a) * L };
            ctx.beginPath(); ctx.moveTo(root.x, root.y);
            ctx.quadraticCurveTo(root.x + Math.cos(a) * L * 0.5 + Math.sin(t * 2 + i) * 0.03 * r, root.y + Math.sin(a) * L * 0.5, tip.x, tip.y);
            ctx.lineWidth = 2.4; ctx.strokeStyle = 'rgba(40,110,255,0.55)'; ctx.stroke();
            ctx.lineWidth = 0.8; ctx.strokeStyle = 'rgba(160,210,255,0.6)'; ctx.stroke();
            dot(ctx, tip.x, tip.y, 1.5, 'rgba(220,240,255,0.85)');
          }
        }

        // body: tapering from head to a long thin tail, with silver and blue bands
        const pts = Array.from({ length: 41 }, (_, i) => this.spine(i / 40, t));
        const w = (k) => r * (k < 0.12 ? 0.1 + k * 1.2 : 0.25 * (1 - (k - 0.12) / 0.88) ** 1.1 + 0.02);
        ctx.beginPath();
        pts.forEach((p, i) => ctx.lineTo(p.x, p.y - w(i / 40)));
        for (let i = 40; i >= 0; i--) ctx.lineTo(pts[i].x, pts[i].y + w(i / 40));
        ctx.closePath();
        const gr = ctx.createLinearGradient(0, -0.2 * r, 0, 0.2 * r);
        gr.addColorStop(0, 'rgba(70,140,255,0.5)'); gr.addColorStop(0.5, 'rgba(210,230,255,0.45)'); gr.addColorStop(1, 'rgba(70,140,255,0.5)');
        ctx.fillStyle = gr; ctx.fill();
        ctx.shadowColor = 'rgba(80,150,255,0.8)'; ctx.shadowBlur = r * 0.12;
        ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(170,215,255,0.7)'; ctx.stroke(); ctx.shadowBlur = 0;
        skin(ctx, [-1 * r, -0.4 * r, 1.4 * r, 0.4 * r], t, { seed: 22, hue: 215, dot: '200,225,255', speck: 40, motes: 6, angle: 1.57, gap: r * 0.05 });
        ctx.beginPath(); pts.slice(0, 36).forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
        ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(30,80,220,0.7)'; ctx.stroke(); // the dark foot stripe

        // head: two small rhinophores and oral tentacles
        const h = pts[0];
        for (const side of [-1, 1]) {
          ctx.beginPath(); ctx.moveTo(h.x + 0.05 * r, h.y + side * 0.06 * r); ctx.lineTo(h.x - 0.08 * r, h.y + side * 0.16 * r);
          ctx.moveTo(h.x, h.y + side * 0.03 * r); ctx.lineTo(h.x - 0.14 * r, h.y + side * 0.07 * r);
          ctx.lineWidth = 1.4; ctx.strokeStyle = 'rgba(160,210,255,0.7)'; ctx.stroke();
        }
      }

      anchors(t) {
        const r = this.r, s = (k) => this.spine(k, t);
        return [
          { x: s(0).x - 0.1 * r, y: s(0).y - 0.14 * r, label: 'RHINOPHORE' },
          { x: s(0.55).x, y: s(0.55).y - 0.8 * r, label: 'CERATA' },
          { ...s(0.3), label: 'FOOT' },
          { ...s(0.95), label: 'TAIL' },
          { x: s(0.1).x, y: s(0.1).y + 0.15 * r, label: 'HEAD' },
          { x: s(0.4).x, y: s(0.4).y + 0.7 * r, label: 'CNIDOSAC' },
        ];
      }
    }

    return BlueDragon;
  });
})(typeof window !== 'undefined' ? window.Specimen : null);
