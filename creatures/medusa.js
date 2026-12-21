/*! Specimen creature: medusa. Part of Specimen (https://github.com/rohitdevdesigns/specimen), MIT License, Copyright (c) 2026 Rohit Kumar. Loaded by specimen-scan.js. */
(function (S) {
  if (!S) return;
  S.define('medusa', ({ TAU, rand, lerp, clamp, clamp01, halo, dot, limb, normalAt, frac, hash, skin }) => {
    class Medusa {
      constructor(r) {
        this.r = r; this.ph = rand(0, TAU);
        this.taxon = 'MEDUSOZOA';
        this.box = [-1.85, -1.9, 1.85, 2.95];
        this.tent = Array.from({ length: 24 }, (_, i) => ({ u: -0.97 + (1.94 * i) / 23, len: rand(2.3, 3.4), off: rand(0, TAU), w: rand(0.5, 1) }));
        this.arms = [-0.22, -0.075, 0.075, 0.22].map((u) => ({ u, len: rand(1.7, 2.3), off: rand(0, TAU) }));
        this.speck = Array.from({ length: 80 }, () => ({ u: rand(-1, 1), v: rand(0.05, 0.95), a: rand(0.08, 0.3) }));
        this.motes = Array.from({ length: 44 }, () => ({ u: rand(-1, 1), v: rand(0.1, 0.9), f: rand(0, TAU), s: rand(0.6, 1.5) }));
      }

      geo(t) {
        const p = Math.sin(t * 1.6 + this.ph), r = this.r;
        return { p, rx: r * (1 + 0.08 * p), ry: r * 0.78 * (1 - 0.08 * p), y0: -0.85 * r };
      }

      tentPt(tn, k, t, g) {
        const r = this.r;
        return {
          x: tn.u * g.rx * 0.96 + tn.u * k * r * 0.3 + Math.sin(t * 1.7 + tn.off + k * 3.2) * k * r * 0.3 + Math.sin(t * 0.5 + tn.off) * k * k * r * 0.25
            + Math.sin(k * 18 + t * 3 + tn.off) * k * k * r * 0.04, // fine coiling toward the tips
          y: g.y0 + r * 0.1 + k * tn.len * r * (1 - 0.06 * g.p),
        };
      }

      armPt(a, k, t, g) {
        const r = this.r;
        return { x: a.u * g.rx + Math.sin(t * 1.2 + a.off + k * 3.6) * k * r * 0.32, y: g.y0 + r * 0.08 + k * a.len * r };
      }

      bell(ctx, g, s) {
        const { rx, ry, y0 } = g, r = this.r, L = 16;
        ctx.beginPath();
        ctx.ellipse(0, y0, rx * s, ry * s, 0, Math.PI, 0);
        for (let i = 0; i < L; i++) {   // scalloped lappets along the margin
          const x1 = rx * s - (2 * rx * s * i) / L, x2 = rx * s - (2 * rx * s * (i + 1)) / L;
          ctx.quadraticCurveTo((x1 + x2) / 2, y0 + r * 0.12 * s, x2, y0);
        }
        ctx.closePath();
      }

      draw(ctx, t) {
        const r = this.r, g = this.geo(t), { rx, ry, y0 } = g;
        halo(ctx, 0, y0 - ry * 0.3, r * 2.6, 'rgba(110,130,255,0.16)');
        halo(ctx, 0, y0 - ry * 0.4, r * 1.1, 'rgba(190,205,255,0.08)');
        ctx.lineCap = 'round';

        // marginal tentacles beaded with nematocyst batteries
        for (const tn of this.tent) {
          const pts = [];
          ctx.beginPath();
          for (let s = 0; s <= 30; s++) {
            const p = this.tentPt(tn, s / 30, t, g);
            pts.push(p);
            s ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y);
          }
          ctx.strokeStyle = `rgba(170,195,255,${0.12 + 0.2 * tn.w})`;
          ctx.lineWidth = 0.6 + 0.5 * tn.w;
          ctx.stroke();
          for (let s = 2; s < 30; s += 3) dot(ctx, pts[s].x, pts[s].y, 0.9, `rgba(215,232,255,${0.5 * (1 - s / 30)})`);
          dot(ctx, pts[0].x, pts[0].y, 1.6, 'rgba(200,225,255,0.65)'); // tentacle bulb
        }

        // oral arms with frilled, lace-like edges
        for (const a of this.arms) {
          const pts = limb(ctx, (k) => this.armPt(a, k, t, g), 26,
            (k) => (1 - k) * r * 0.1 + 1,
            (k) => `rgba(${lerp(235, 150, k) | 0},${lerp(225, 140, k) | 0},255,${0.5 - k * 0.35})`);
          ctx.beginPath();
          for (let i = 1; i < pts.length; i++) {
            const k = i / (pts.length - 1), p = pts[i], n = normalAt(pts, i);
            const w = ((1 - k) * r * 0.1 + 1) * 0.5;
            const f = (1 - k) * r * 0.13 * (0.55 + 0.45 * Math.sin(k * 38 + t * 3.5 + a.off));
            ctx.moveTo(p.x + n.x * w, p.y + n.y * w); ctx.lineTo(p.x + n.x * (w + f), p.y + n.y * (w + f) + f * 0.3);
            ctx.moveTo(p.x - n.x * w, p.y - n.y * w); ctx.lineTo(p.x - n.x * (w + f), p.y - n.y * (w + f) + f * 0.3);
          }
          ctx.lineWidth = 0.8;
          ctx.strokeStyle = 'rgba(220,200,255,0.22)';
          ctx.stroke();
          // bright midrib
          ctx.beginPath();
          pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
          ctx.lineWidth = 0.6;
          ctx.strokeStyle = 'rgba(255,245,255,0.35)';
          ctx.stroke();
        }

        // velum: thin translucent shelf under the margin
        ctx.beginPath();
        ctx.ellipse(0, y0 + r * 0.06, rx * 0.9, r * 0.05, 0, 0, TAU);
        ctx.fillStyle = 'rgba(170,180,255,0.08)';
        ctx.fill();

        // manubrium
        ctx.beginPath();
        ctx.ellipse(0, y0 + r * 0.12, r * 0.09, r * 0.2, 0, 0, TAU);
        ctx.fillStyle = 'rgba(235,220,255,0.35)';
        ctx.fill();

        // exumbrella (outer bell)
        this.bell(ctx, g, 1);
        const gr = ctx.createRadialGradient(0, y0 - ry * 0.6, 0, 0, y0 - ry * 0.3, rx * 1.1);
        gr.addColorStop(0, 'rgba(240,244,255,0.68)');
        gr.addColorStop(0.35, 'rgba(185,200,255,0.4)');
        gr.addColorStop(0.75, 'rgba(120,110,255,0.2)');
        gr.addColorStop(1, 'rgba(90,70,255,0.1)');
        ctx.shadowColor = 'rgba(140,170,255,0.7)';
        ctx.shadowBlur = r * 0.35;
        ctx.fillStyle = gr;
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.lineWidth = 1;
        ctx.strokeStyle = 'rgba(220,235,255,0.45)';
        ctx.stroke();

        // subumbrella (inner layer, gives translucent depth)
        this.bell(ctx, g, 0.8);
        ctx.fillStyle = 'rgba(120,130,255,0.12)';
        ctx.fill();

        // ring canal
        ctx.beginPath();
        ctx.ellipse(0, y0 + r * 0.02, rx * 0.96, r * 0.07, 0, 0, TAU);
        ctx.strokeStyle = 'rgba(255,255,255,0.3)';
        ctx.stroke();

        // radial canals
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const u = -0.875 + i * 0.25;
          ctx.moveTo(0, y0 - ry * 0.88);
          ctx.quadraticCurveTo(u * rx * 0.72, y0 - ry * 0.78, u * rx * 0.96, y0);
        }
        ctx.lineWidth = 0.9;
        ctx.strokeStyle = 'rgba(255,255,255,0.26)';
        ctx.stroke();

        // four horseshoe gonads, seen side-on through the bell as soft glowing arches
        for (const u of [-0.42, -0.14, 0.14, 0.42]) {
          const cx = u * rx, cy = y0 - ry * (0.38 - Math.abs(u) * 0.2);
          const back = Math.abs(u) < 0.3 ? 0.6 : 1; // inner pair sits behind, dimmer
          halo(ctx, cx, cy, rx * 0.16, `rgba(255,140,230,${0.18 * back})`);
          ctx.beginPath();
          ctx.ellipse(cx, cy, rx * 0.11, ry * 0.09, u * 0.5, Math.PI * 1.05, Math.PI * 1.95);
          ctx.lineWidth = 4; ctx.strokeStyle = `rgba(255,140,230,${0.22 * back})`; ctx.stroke();
          ctx.lineWidth = 1; ctx.strokeStyle = `rgba(255,220,250,${0.45 * back})`; ctx.stroke();
        }
        // apex glow
        halo(ctx, 0, y0 - ry * 0.62, r * 0.55, 'rgba(225,235,255,0.22)');

        // mesoglea speckle
        for (const s of this.speck) {
          dot(ctx, s.u * rx * 0.92 * Math.sqrt(1 - s.v * s.v), y0 - s.v * ry * 0.92, 0.7, `rgba(230,240,255,${s.a})`);
        }

        // hairline striations across the exumbrella
        ctx.beginPath();
        for (let i = 0; i < 30; i++) {
          const u = -0.96 + (1.92 * i) / 29;
          ctx.moveTo(0, y0 - ry * 0.97);
          ctx.quadraticCurveTo(u * rx * 0.85, y0 - ry * 0.9, u * rx * 0.99, y0 - r * 0.01);
        }
        ctx.lineWidth = 0.5;
        ctx.strokeStyle = 'rgba(220,230,255,0.1)';
        ctx.stroke();

        // iridescent rim: hue travels around the bell edge
        ctx.lineWidth = 1.4;
        for (let i = 0; i < 48; i++) {
          const a0 = Math.PI + (i / 48) * Math.PI, a1 = Math.PI + ((i + 1) / 48) * Math.PI;
          const hue = (((200 + 90 * Math.sin(a0 * 4 + t * 1.2)) % 360) + 360) % 360;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a0) * rx, y0 + Math.sin(a0) * ry);
          ctx.lineTo(Math.cos(a1) * rx, y0 + Math.sin(a1) * ry);
          ctx.strokeStyle = `hsla(${hue},90%,75%,0.4)`;
          ctx.stroke();
        }

        // drifting light motes inside the bell
        for (const m of this.motes) {
          const a = 0.15 + 0.6 * Math.max(0, Math.sin(t * 1.8 + m.f));
          dot(ctx, m.u * rx * 0.7 * Math.sqrt(1 - m.v * m.v), y0 - m.v * ry * 0.85 + Math.sin(t * 0.7 + m.f) * r * 0.03, m.s, `rgba(200,240,255,${a})`);
        }

        // rhopalia (sense organs) between lappets
        for (let i = 1; i < 8; i++) {
          const x = rx - (2 * rx * i * 2) / 16;
          const a = 0.5 + 0.5 * Math.max(0, Math.sin(t * 2.5 + i));
          dot(ctx, x, y0 + r * 0.01, 1.8, `rgba(170,255,255,${a})`);
        }
      }

      anchors(t) {
        const r = this.r, g = this.geo(t), { rx, ry, y0 } = g;
        return [
          { x: 0, y: y0 - ry * 0.82, label: 'MESOGLEA' },
          { x: -0.14 * rx, y: y0 - ry * 0.415, label: 'GONAD' },
          { x: rx * 0.25, y: y0, label: 'RHOPALIUM' },
          { x: rx * 0.96, y: y0 + r * 0.02, label: 'RING-CANAL' },
          { x: -0.45 * rx, y: y0 - ry * 0.62, label: 'RADIAL-CANAL' },
          { x: 0, y: y0 + r * 0.22, label: 'MANUBRIUM' },
          { ...this.armPt(this.arms[0], 0.6, t, g), label: 'ORAL-ARM' },
          { ...this.tentPt(this.tent[4], 0.5, t, g), label: 'NEMATOCYST' },
          { ...this.tentPt(this.tent[19], 0.9, t, g), label: 'TENTACLE' },
          { x: -rx * 0.88, y: y0 + r * 0.05, label: 'LAPPET' },
        ];
      }
    }

    return Medusa;
  });
})(typeof window !== 'undefined' ? window.Specimen : null);
