/*! Specimen creature: giant-siphonophore. Part of Specimen (https://github.com/rohitdevdesigns/specimen), MIT License, Copyright (c) 2026 Rohit Kumar. Loaded by specimen-scan.js. */
(function (S) {
  if (!S) return;
  S.define('giant-siphonophore', ({ TAU, rand, lerp, clamp, clamp01, halo, dot, limb, normalAt, frac, hash, skin }) => {
    class GiantSiphonophore {
      constructor(r) {
        this.r = r; this.ph = rand(0, TAU);
        this.taxon = 'PRAYA';
        this.box = [-1.25, -1.4, 1.2, 4.3];
        this.units = Array.from({ length: 15 }, (_, i) => ({ k: 0.08 + (i / 14) * 0.88, len: rand(0.55, 0.9), off: rand(0, TAU), side: i % 2 ? 1 : -1 }));
      }

      stem(k, t) {
        const r = this.r;
        return { x: Math.sin(k * 3.2 - t * 0.55 + this.ph) * r * 0.6 * Math.sqrt(k), y: -0.55 * r + k * 4.1 * r };
      }

      tentPt(u, k, t) {
        const b = this.stem(u.k, t), r = this.r;
        return { x: b.x + u.side * k * r * 0.25 + Math.sin(t * 1.4 + u.off + k * 4) * k * r * 0.3, y: b.y + k * u.len * r };
      }

      draw(ctx, t) {
        const r = this.r;
        ctx.lineCap = 'round';

        // stem: a single glowing thread
        ctx.beginPath();
        for (let i = 0; i <= 60; i++) { const p = this.stem(i / 60, t); i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); }
        ctx.lineWidth = 1.6; ctx.strokeStyle = 'rgba(200,225,255,0.55)'; ctx.stroke();

        // repeated units (cormidia): bract, feeding polyp, fishing tentacle
        for (const u of this.units) {
          const b = this.stem(u.k, t), glow = 0.5 + 0.5 * Math.sin(t * 2 - u.k * 9);
          halo(ctx, b.x, b.y, r * 0.22, `rgba(110,170,255,${0.12 + 0.12 * glow})`);
          // fishing tentacle with side threads
          ctx.beginPath();
          let prev = null;
          for (let i = 0; i <= 20; i++) {
            const p = this.tentPt(u, i / 20, t);
            i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y);
            if (i % 3 === 0 && i && prev) { ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + u.side * r * 0.06, p.y + r * 0.05); ctx.moveTo(p.x, p.y); }
            prev = p;
          }
          ctx.lineWidth = 0.7; ctx.strokeStyle = 'rgba(190,215,255,0.42)'; ctx.stroke();
          for (let i = 3; i <= 20; i += 3) { const q = this.tentPt(u, i / 20, t); dot(ctx, q.x + u.side * r * 0.06, q.y + r * 0.05, 0.9, 'rgba(200,225,255,0.5)'); } // tentilla beads
          // bract: a clear leaf over the unit
          const bx = b.x - u.side * r * 0.08;
          ctx.beginPath();
          ctx.ellipse(bx, b.y - r * 0.03, r * 0.13, r * 0.07, u.side * 0.5, 0, TAU);
          ctx.fillStyle = 'rgba(170,200,255,0.12)'; ctx.fill();
          ctx.lineWidth = 0.8; ctx.strokeStyle = 'rgba(210,230,255,0.4)'; ctx.stroke();
          // feeding polyp
          ctx.beginPath();
          ctx.moveTo(b.x, b.y); ctx.quadraticCurveTo(b.x + u.side * r * 0.04, b.y + r * 0.08, b.x + u.side * r * 0.02, b.y + r * 0.15);
          ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,220,200,0.35)'; ctx.stroke();
          dot(ctx, b.x, b.y, 1.6, `rgba(150,210,255,${0.5 + 0.5 * glow})`);
        }

        // two swimming bells at the front, pulsing in turn
        for (const side of [-1, 1]) {
          const beat = 1 + 0.08 * Math.sin(t * 3 + (side > 0 ? Math.PI : 0)), x = side * r * 0.3, y = -0.85 * r;
          halo(ctx, x, y, r * 0.6, 'rgba(140,170,255,0.12)');
          ctx.beginPath();
          ctx.ellipse(x, y, r * 0.3 * beat, r * 0.42 / beat, side * 0.18, 0, TAU);
          const gr = ctx.createRadialGradient(x, y - r * 0.15, 0, x, y, r * 0.45);
          gr.addColorStop(0, 'rgba(225,235,255,0.3)'); gr.addColorStop(1, 'rgba(120,140,255,0.06)');
          ctx.shadowColor = 'rgba(150,180,255,0.6)'; ctx.shadowBlur = r * 0.2;
          ctx.fillStyle = gr; ctx.fill(); ctx.shadowBlur = 0;
          ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(220,232,255,0.5)'; ctx.stroke();
          skin(ctx, [x - 0.3 * r, y - 0.42 * r, x + 0.3 * r, y + 0.42 * r], t, { seed: 3 + side, hue: 220, speck: 30, motes: 6, rim: 0.4 });
          // inner swimming cavity and oil canal
          ctx.beginPath(); ctx.ellipse(x + side * r * 0.03, y + r * 0.06, r * 0.17 * beat, r * 0.26 / beat, side * 0.18, 0, TAU);
          ctx.lineWidth = 0.8; ctx.strokeStyle = 'rgba(200,220,255,0.3)'; ctx.stroke();
          ctx.beginPath(); ctx.moveTo(x, y - r * 0.3); ctx.quadraticCurveTo(x - side * r * 0.12, y, x - side * r * 0.04, y + r * 0.32);
          ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(255,230,180,0.35)'; ctx.stroke();
        }
      }

      anchors(t) {
        const r = this.r, u = this.units, s = (k) => this.stem(k, t);
        return [
          { x: -0.3 * r, y: -1.1 * r, label: 'NECTOPHORE' },
          { x: 0.32 * r, y: -0.75 * r, label: 'SOMATOCYST' },
          { ...s(0.35), label: 'STEM' },
          { x: s(u[3].k).x - u[3].side * r * 0.08, y: s(u[3].k).y, label: 'BRACT' },
          { x: s(u[6].k).x, y: s(u[6].k).y + r * 0.12, label: 'GASTROZOOID' },
          { ...this.tentPt(u[9], 0.8, t), label: 'TENTACLE' },
          { ...s(u[12].k), label: 'CORMIDIUM' },
        ];
      }
    }

    return GiantSiphonophore;
  });
})(typeof window !== 'undefined' ? window.Specimen : null);
