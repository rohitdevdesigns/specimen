/*! Specimen creature: man-o-war. Part of Specimen (https://github.com/rohitdevdesigns/specimen), MIT License, Copyright (c) 2026 Rohit Kumar. Loaded by specimen-scan.js. */
(function (S) {
  if (!S) return;
  S.define('man-o-war', ({ TAU, rand, lerp, clamp, clamp01, halo, dot, limb, normalAt, frac, hash, skin }) => {
    // Portuguese man o' war: a gas float with a crest, riding the surface, blue coiled tentacles below
    class ManOWar {
      constructor(r) {
        this.r = r; this.ph = rand(0, TAU);
        this.taxon = 'PHYSALIA';
        this.box = [-1.6, -1.55, 1.55, 2.6];
        this.long = Array.from({ length: 9 }, (_, i) => ({ x: -0.55 + i * 0.13 + rand(-0.04, 0.04), len: i % 3 === 1 ? rand(2.6, 3) : rand(1.3, 2.1), off: rand(0, TAU), coil: rand(0.3, 0.7) }));
        this.polyps = Array.from({ length: 34 }, () => ({ x: rand(-0.6, 0.55), len: rand(0.18, 0.5), off: rand(0, TAU), pink: Math.random() < 0.4 }));
      }

      bob(t) { return Math.sin(t * 0.9 + this.ph) * 0.04 * this.r; }

      tentPt(tn, k, t) {
        const r = this.r, b = this.bob(t);
        // the fishing tentacles contract into coils near the top
        const coil = Math.max(0, 1 - k / tn.coil);
        return {
          x: tn.x * r + Math.sin(k * 26 + tn.off) * coil * r * 0.06 + Math.sin(t * 0.8 + tn.off + k * 3) * k * r * 0.3,
          y: -0.55 * r + b + k * tn.len * r * (1 - coil * 0.5),
        };
      }

      draw(ctx, t) {
        const r = this.r, b = this.bob(t), sway = Math.sin(t * 0.9 + this.ph) * 0.06;
        halo(ctx, 0, -0.75 * r, 1.8 * r, 'rgba(140,120,255,0.12)');
        ctx.lineCap = 'round';

        // the water surface
        ctx.beginPath();
        for (let x = -1.5; x <= 1.5; x += 0.05) {
          const y = -0.62 * r + Math.sin(x * 4 + t * 1.5) * 0.025 * r;
          x === -1.5 ? ctx.moveTo(x * r, y) : ctx.lineTo(x * r, y);
        }
        ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(170,210,255,0.3)'; ctx.stroke();
        for (let i = 0; i < 18; i++) { // light glinting on the surface
          const x = (-1.45 + i * 0.17) * r, a = Math.max(0, Math.sin(t * 2.4 + i * 1.9));
          dot(ctx, x, -0.62 * r + Math.sin(x / r * 4 + t * 1.5) * 0.025 * r, 1, `rgba(220,240,255,${0.15 + 0.6 * a * a})`);
        }

        // long fishing tentacles, beaded with stinging cells
        for (const tn of this.long) {
          const pts = [];
          ctx.beginPath();
          for (let i = 0; i <= 50; i++) { const p = this.tentPt(tn, i / 50, t); pts.push(p); i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); }
          ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(70,140,255,0.6)'; ctx.stroke();
          for (let i = 4; i < 50; i += 3) dot(ctx, pts[i].x, pts[i].y, 1.1, `rgba(120,180,255,${0.55 * (1 - i / 60)})`);
        }

        // cluster of feeding and reproductive polyps under the float
        ctx.beginPath();
        for (const p of this.polyps) {
          const x = p.x * r, y = -0.58 * r + b;
          ctx.moveTo(x, y);
          ctx.quadraticCurveTo(x + Math.sin(t * 1.6 + p.off) * r * 0.05, y + p.len * r * 0.5, x + Math.sin(t * 1.2 + p.off) * r * 0.08, y + p.len * r);
        }
        ctx.lineWidth = 1.6; ctx.strokeStyle = 'rgba(200,150,255,0.35)'; ctx.stroke();
        for (const p of this.polyps) if (p.pink) dot(ctx, p.x * r + Math.sin(t * 1.2 + p.off) * r * 0.08, -0.58 * r + b + p.len * r, 1.6, 'rgba(255,160,220,0.6)');

        // the float
        ctx.save();
        ctx.translate(0, -0.78 * r + b);
        ctx.rotate(-0.22 + sway);
        ctx.beginPath();
        ctx.moveTo(-1.0 * r, 0.04 * r);
        ctx.bezierCurveTo(-0.95 * r, -0.12 * r, -0.4 * r, -0.3 * r, 0.25 * r, -0.28 * r);
        ctx.bezierCurveTo(0.75 * r, -0.26 * r, 0.98 * r, -0.04 * r, 0.8 * r, 0.14 * r);
        ctx.bezierCurveTo(0.35 * r, 0.24 * r, -0.45 * r, 0.22 * r, -1.0 * r, 0.04 * r);
        const gr = ctx.createLinearGradient(-0.9 * r, 0, 0.9 * r, 0);
        gr.addColorStop(0, 'rgba(120,170,255,0.35)'); gr.addColorStop(0.6, 'rgba(170,140,255,0.32)'); gr.addColorStop(1, 'rgba(255,150,220,0.3)');
        ctx.shadowColor = 'rgba(170,150,255,0.7)'; ctx.shadowBlur = r * 0.25;
        ctx.fillStyle = gr; ctx.fill(); ctx.shadowBlur = 0;
        ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(220,220,255,0.6)'; ctx.stroke();
        skin(ctx, [-1 * r, -0.32 * r, 1 * r, 0.26 * r], t, { seed: 14, hue: 260, dot: '230,220,255', speck: 50, motes: 12, angle: 0.25 });
        // the crest (sail): a pleated, ruffled ridge that grows out of the top of the float
        const bez = (p0, p1, p2, p3, u) => {
          const q = 1 - u;
          return [q * q * q * p0[0] + 3 * q * q * u * p1[0] + 3 * q * u * u * p2[0] + u * u * u * p3[0], q * q * q * p0[1] + 3 * q * q * u * p1[1] + 3 * q * u * u * p2[1] + u * u * u * p3[1]];
        };
        const top = (s) => (s < 0.5
          ? bez([-1.0, 0.04], [-0.95, -0.12], [-0.4, -0.3], [0.25, -0.28], 0.4 + s * 1.2)
          : bez([0.25, -0.28], [0.75, -0.26], [0.98, -0.04], [0.8, 0.14], (s - 0.5) * 1.0)).map((v) => v * r);
        const base = [], edge = [];
        for (let i = 0; i <= 40; i++) {
          const s = i / 40, [x, y] = top(s);
          const h = Math.sin(Math.PI * s) ** 0.8 * 0.22 * r + Math.abs(Math.sin(s * 9 * Math.PI + t * 1.5)) * 0.035 * r * Math.sin(Math.PI * s);
          base.push([x, y + 0.02 * r]);
          edge.push([x + 0.03 * r * Math.sin(Math.PI * s), y - h]);
        }
        ctx.beginPath();
        base.forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p)));
        for (let i = edge.length - 1; i >= 0; i--) ctx.lineTo(...edge[i]);
        ctx.closePath();
        const cg = ctx.createLinearGradient(0, -0.6 * r, 0, -0.2 * r);
        cg.addColorStop(0, 'rgba(255,120,200,0.32)'); cg.addColorStop(1, 'rgba(190,140,255,0.1)');
        ctx.fillStyle = cg; ctx.fill();
        ctx.beginPath();
        for (let i = 2; i < 40; i += 3) { ctx.moveTo(...base[i]); ctx.lineTo(...edge[i]); } // pleats
        ctx.lineWidth = 0.6; ctx.strokeStyle = 'rgba(255,190,230,0.3)'; ctx.stroke();
        ctx.beginPath();
        edge.forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p)));
        ctx.lineWidth = 1.3; ctx.strokeStyle = 'rgba(255,150,215,0.85)'; ctx.stroke();
        // highlight
        ctx.beginPath(); ctx.ellipse(-0.2 * r, -0.12 * r, 0.35 * r, 0.06 * r, -0.1, 0, TAU);
        ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fill();
        ctx.restore();
      }

      anchors(t) {
        const r = this.r, b = this.bob(t);
        return [
          { x: 0.05 * r, y: -1.2 * r + b, label: 'CREST' },
          { x: 0.5 * r, y: -0.82 * r + b, label: 'PNEUMATOPHORE' },
          { x: -0.2 * r, y: -0.35 * r + b, label: 'GASTROZOOID' },
          { ...this.tentPt(this.long[1], 0.15, t), label: 'COIL' },
          { ...this.tentPt(this.long[5], 0.7, t), label: 'DACTYLOZOOID' },
          { x: 1.1 * r, y: -0.62 * r, label: 'SURFACE' },
        ];
      }
    }

    return ManOWar;
  });
})(typeof window !== 'undefined' ? window.Specimen : null);
