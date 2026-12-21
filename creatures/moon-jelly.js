/*! Specimen creature: moon-jelly. Part of Specimen (https://github.com/rohitdevdesigns/specimen), MIT License, Copyright (c) 2026 Rohit Kumar. Loaded by specimen-scan.js. */
(function (S) {
  if (!S) return;
  S.define('moon-jelly', ({ TAU, rand, lerp, clamp, clamp01, halo, dot, limb, normalAt, frac, hash, skin }) => {
    class MoonJelly {
      constructor(r) {
        this.r = r; this.ph = rand(0, TAU);
        this.taxon = 'AURELIA';
        this.box = [-1.65, -0.75, 1.65, 1.15];
        this.fringe = Array.from({ length: 96 }, (_, i) => ({ u: -1 + (2 * i) / 95, len: rand(0.16, 0.34), off: rand(0, TAU) }));
        this.arms = [-0.16, -0.05, 0.05, 0.16].map((u) => ({ u, len: rand(0.75, 1), off: rand(0, TAU) }));
        this.motes = Array.from({ length: 40 }, () => ({ u: rand(-1, 1), v: rand(0.1, 0.9), f: rand(0, TAU) }));
      }

      geo(t) {
        const p = Math.sin(t * 1.3 + this.ph), r = this.r;
        return { p, rx: r * 1.35 * (1 + 0.07 * p), ry: r * 0.52 * (1 - 0.1 * p), y0: 0 };
      }

      rimPt(u, g) { return { x: u * g.rx, y: g.y0 + Math.sqrt(Math.max(0, 1 - u * u)) * g.ry * 0.16 }; }

      armPt(a, k, t, g) {
        const r = this.r;
        return { x: a.u * g.rx * 1.3 + Math.sin(t * 1.1 + a.off + k * 3) * k * r * 0.22, y: g.y0 + r * 0.1 + k * a.len * r };
      }

      gonads(t, g) {
        // four horseshoes on the bell, drawn in perspective around the centre
        return [0, 1, 2, 3].map((i) => {
          const a = (i / 4) * TAU + Math.PI / 4 + t * 0.05;
          return { x: Math.cos(a) * g.rx * 0.33, y: g.y0 - g.ry * 0.5 + Math.sin(a) * g.ry * 0.28, a, front: Math.sin(a) > 0 };
        });
      }

      draw(ctx, t) {
        const r = this.r, g = this.geo(t), { rx, ry, y0 } = g;
        halo(ctx, 0, y0 - ry * 0.3, r * 2.4, 'rgba(120,140,255,0.13)');
        ctx.lineCap = 'round';

        // oral arms: short frilled ribbons under the centre
        for (const a of this.arms) {
          const pts = limb(ctx, (k) => this.armPt(a, k, t, g), 18, (k) => (1 - k) * r * 0.08 + 0.8, (k) => `rgba(220,215,255,${0.45 - k * 0.3})`);
          ctx.beginPath();
          for (let i = 2; i < pts.length; i += 2) {
            const n = normalAt(pts, i), f = (1 - i / pts.length) * r * 0.09 * (0.6 + 0.4 * Math.sin(i * 1.7 + t * 3 + a.off));
            ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(pts[i].x + n.x * f, pts[i].y + n.y * f + f * 0.4);
            ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(pts[i].x - n.x * f, pts[i].y - n.y * f + f * 0.4);
          }
          ctx.lineWidth = 0.7; ctx.strokeStyle = 'rgba(230,215,255,0.25)'; ctx.stroke();
        }

        // marginal fringe: a curtain of very fine short tentacles
        ctx.beginPath();
        for (const f of this.fringe) {
          const b = this.rimPt(f.u, g), L = f.len * r;
          ctx.moveTo(b.x, b.y);
          ctx.quadraticCurveTo(b.x + Math.sin(t * 2 + f.off) * L * 0.3, b.y + L * 0.5, b.x + f.u * L * 0.25 + Math.sin(t * 1.6 + f.off) * L * 0.35, b.y + L);
        }
        ctx.lineWidth = 0.5; ctx.strokeStyle = 'rgba(200,215,255,0.32)'; ctx.stroke();
        for (let i = 0; i < this.fringe.length; i += 2) { // beads at the tips of the fringe
          const f = this.fringe[i], b = this.rimPt(f.u, g), L = f.len * r;
          dot(ctx, b.x + f.u * L * 0.25 + Math.sin(t * 1.6 + f.off) * L * 0.35, b.y + L, 0.8, 'rgba(215,230,255,0.5)');
        }

        // bell: a wide shallow saucer
        ctx.beginPath();
        ctx.ellipse(0, y0, rx, ry, 0, Math.PI, 0);
        ctx.ellipse(0, y0, rx, ry * 0.16, 0, 0, Math.PI);
        const gr = ctx.createRadialGradient(0, y0 - ry * 0.6, 0, 0, y0 - ry * 0.3, rx);
        gr.addColorStop(0, 'rgba(235,240,255,0.42)');
        gr.addColorStop(0.5, 'rgba(170,185,255,0.2)');
        gr.addColorStop(1, 'rgba(110,110,255,0.07)');
        ctx.shadowColor = 'rgba(150,175,255,0.6)'; ctx.shadowBlur = r * 0.3;
        ctx.fillStyle = gr; ctx.fill(); ctx.shadowBlur = 0;
        ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(220,232,255,0.45)'; ctx.stroke();
        skin(ctx, [-rx, y0 - ry, rx, y0 + ry * 0.16], t, { seed: 2, hue: 230, speck: 80, motes: 16, angle: 1.4 });

        // branching radial canals, seen across the top of the bell
        ctx.beginPath();
        for (let i = 0; i < 16; i++) {
          const a = (i / 16) * TAU + t * 0.05, ex = Math.cos(a), ey = Math.sin(a);
          const sx = ex * rx * 0.18, sy = y0 - ry * 0.5 + ey * ry * 0.14, tx = ex * rx * 0.97, ty = y0 - ry * 0.5 + ey * ry * 0.6;
          const top = y0 - Math.sqrt(Math.max(0, 1 - ex * ex)) * ry; // stay on the dome
          const fy = Math.min(ty, y0), my = Math.max(top, (sy + fy) / 2);
          ctx.moveTo(sx, sy); ctx.quadraticCurveTo((sx + tx) / 2, my, tx, fy);
          if (i % 2) { // adradial canals fork near the rim
            ctx.moveTo(lerp(sx, tx, 0.6), lerp(sy, fy, 0.6)); ctx.lineTo(tx + ey * rx * 0.06, fy);
            ctx.moveTo(lerp(sx, tx, 0.6), lerp(sy, fy, 0.6)); ctx.lineTo(tx - ey * rx * 0.06, fy);
          }
        }
        ctx.lineWidth = 0.6; ctx.strokeStyle = 'rgba(235,240,255,0.2)'; ctx.stroke();

        // ring canal and rhopalia
        ctx.beginPath(); ctx.ellipse(0, y0, rx * 0.98, ry * 0.15, 0, 0, TAU);
        ctx.lineWidth = 0.8; ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.stroke();
        for (let i = 0; i < 8; i++) {
          const u = Math.cos((i / 8) * TAU + 0.2), p = this.rimPt(u, g);
          dot(ctx, p.x, p.y, 1.6, `rgba(170,255,255,${0.45 + 0.5 * Math.max(0, Math.sin(t * 2.5 + i))})`);
        }

        // the four horseshoe gonads: the moon jelly's signature
        for (const s of this.gonads(t, g)) {
          const back = s.front ? 1 : 0.55;
          halo(ctx, s.x, s.y, rx * 0.17, `rgba(255,140,220,${0.2 * back})`);
          ctx.beginPath();
          ctx.ellipse(s.x, s.y, rx * 0.1, ry * 0.22, 0, s.a + 0.85, s.a + TAU - 0.85);
          ctx.lineWidth = 5; ctx.strokeStyle = `rgba(255,140,225,${0.28 * back})`; ctx.stroke();
          ctx.lineWidth = 1.4; ctx.strokeStyle = `rgba(255,225,250,${0.7 * back})`; ctx.stroke();
        }
        dot(ctx, 0, y0 - ry * 0.5, r * 0.05, 'rgba(240,230,255,0.4)'); // mouth seen through the bell

        for (const m of this.motes) {
          const a = 0.12 + 0.5 * Math.max(0, Math.sin(t * 1.6 + m.f));
          dot(ctx, m.u * rx * 0.85 * Math.sqrt(1 - m.v * m.v), y0 - m.v * ry * 0.85, 0.9, `rgba(210,240,255,${a})`);
        }
      }

      anchors(t) {
        const r = this.r, g = this.geo(t), { rx, ry, y0 } = g, gs = this.gonads(t, g);
        const front = gs.find((s) => s.front) || gs[0];
        return [
          { x: front.x, y: front.y, label: 'GONAD' },
          { x: 0, y: y0 - ry * 0.85, label: 'MESOGLEA' },
          { ...this.rimPt(-0.92, g), label: 'RHOPALIUM' },
          { x: rx * 0.7, y: y0 - ry * 0.45, label: 'RADIAL-CANAL' },
          { ...this.rimPt(0.97, g), label: 'RING-CANAL' },
          { x: this.rimPt(0.5, g).x, y: y0 + r * 0.22, label: 'FRINGE' },
          { ...this.armPt(this.arms[2], 0.7, t, g), label: 'ORAL-ARM' },
          { x: 0, y: y0 + r * 0.05, label: 'MANUBRIUM' },
        ];
      }
    }

    return MoonJelly;
  });
})(typeof window !== 'undefined' ? window.Specimen : null);
