/*! Specimen creature: vampire-squid. Part of Specimen (https://github.com/rohitdevdesigns/specimen), MIT License, Copyright (c) 2026 Rohit Kumar. Loaded by specimen-scan.js. */
(function (S) {
  if (!S) return;
  S.define('vampire-squid', ({ TAU, rand, lerp, clamp, clamp01, halo, dot, limb, normalAt, frac, hash, skin }) => {
    class VampireSquid {
      constructor(r) {
        this.r = r; this.ph = rand(0, TAU);
        this.taxon = 'VAMPYROTEUTHIS';
        this.box = [-1.75, -1.75, 1.8, 2.15];
        this.arms = Array.from({ length: 8 }, (_, i) => ({ a: -1 + (2 * i) / 7, len: rand(1.45, 1.65), off: rand(0, TAU) }));
        this.skin = Array.from({ length: 60 }, () => ({ x: rand(-0.4, 0.4), y: rand(-1.55, -0.35), f: rand(0, TAU) }));
      }

      open(t) { return 0.75 + 0.25 * Math.sin(t * 0.9 + this.ph); } // the cloak slowly opens and closes

      armPt(a, k, t) {
        const r = this.r, spread = a.a * (0.55 + 0.5 * this.open(t)), curl = k * k * 0.6 * Math.sign(a.a || 1);
        const ang = spread + curl * (0.6 + 0.4 * Math.sin(t * 1.2 + a.off));
        return { x: Math.sin(ang) * k * a.len * r, y: -0.25 * r + Math.cos(ang) * k * a.len * r * 0.9 };
      }

      draw(ctx, t) {
        const r = this.r, flap = Math.sin(t * 2 + this.ph) * 0.25;
        halo(ctx, 0, -0.4 * r, 2.4 * r, 'rgba(200,90,150,0.1)');
        ctx.lineCap = 'round';

        // two long sensory filaments trailing below
        for (const side of [-1, 1]) {
          ctx.beginPath();
          for (let i = 0; i <= 30; i++) {
            const k = i / 30, x = side * r * (0.1 + k * 0.35) + Math.sin(t * 1.1 + k * 5 + side) * k * r * 0.25, y = -0.1 * r + k * 2.15 * r;
            i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
          }
          ctx.lineWidth = 0.8; ctx.strokeStyle = 'rgba(220,200,255,0.35)'; ctx.stroke();
        }

        // the cloak: webbing between neighbouring arms, out to most of their length
        const pts = this.arms.map((a) => Array.from({ length: 21 }, (_, i) => this.armPt(a, i / 20, t)));
        ctx.beginPath();
        ctx.moveTo(pts[0][0].x, pts[0][0].y);
        for (let i = 0; i <= 16; i++) ctx.lineTo(pts[0][i].x, pts[0][i].y);
        for (let a = 1; a < 8; a++) {
          const p0 = pts[a - 1][16], p1 = pts[a][16];
          ctx.quadraticCurveTo((p0.x + p1.x) / 2 * 0.86, (p0.y + p1.y) / 2 * 0.9 - r * 0.05, p1.x, p1.y);
        }
        for (let i = 16; i >= 0; i--) ctx.lineTo(pts[7][i].x, pts[7][i].y);
        ctx.closePath();
        const web = ctx.createRadialGradient(0, -0.25 * r, 0, 0, -0.25 * r, 1.6 * r);
        web.addColorStop(0, 'rgba(210,90,140,0.2)'); web.addColorStop(1, 'rgba(130,50,120,0.08)');
        ctx.fillStyle = web; ctx.fill();
        ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(255,170,210,0.45)'; ctx.stroke();
        skin(ctx, [-1.6 * r, -0.3 * r, 1.6 * r, 1.6 * r], t, { seed: 6, hue: 330, dot: '255,210,230', speck: 60, motes: 12, rim: 0.35, angle: 1.57 });
        ctx.beginPath(); // veins running out through the web
        for (let a = 1; a < 8; a++) {
          const p0 = pts[a - 1][14], p1 = pts[a][14];
          ctx.moveTo(pts[a][2].x, pts[a][2].y); ctx.quadraticCurveTo((pts[a][8].x + (p0.x + p1.x) / 2) / 2, (pts[a][8].y + (p0.y + p1.y) / 2) / 2, (p0.x + p1.x) / 2, (p0.y + p1.y) / 2);
        }
        ctx.lineWidth = 0.6; ctx.strokeStyle = 'rgba(255,200,225,0.25)'; ctx.stroke();

        // arms, lined on the inside with soft spines (cirri)
        for (const [i, a] of this.arms.entries()) {
          const p = pts[i];
          ctx.beginPath(); p.forEach((q, j) => (j ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)));
          ctx.lineWidth = 1.4; ctx.strokeStyle = 'rgba(255,190,220,0.5)'; ctx.stroke();
          ctx.beginPath();
          for (let j = 3; j < 18; j += 2) {
            const n = normalAt(p, j), L = r * 0.06;
            ctx.moveTo(p[j].x, p[j].y); ctx.lineTo(p[j].x + n.x * L, p[j].y + n.y * L);
            ctx.moveTo(p[j].x, p[j].y); ctx.lineTo(p[j].x - n.x * L, p[j].y - n.y * L);
          }
          ctx.lineWidth = 0.7; ctx.strokeStyle = 'rgba(255,235,245,0.4)'; ctx.stroke();
          // glowing arm tips
          const tip = p[20], f = 0.5 + 0.5 * Math.max(0, Math.sin(t * 2.2 + a.off));
          halo(ctx, tip.x, tip.y, r * 0.12, `rgba(120,200,255,${0.45 * f})`);
          dot(ctx, tip.x, tip.y, 1.8, `rgba(220,245,255,${0.6 + 0.4 * f})`);
        }

        // ear-like fins
        for (const side of [-1, 1]) {
          ctx.beginPath();
          ctx.ellipse(side * 0.52 * r, -1.3 * r, 0.3 * r, 0.16 * r, side * (0.5 + flap), 0, TAU);
          ctx.fillStyle = 'rgba(230,110,160,0.14)'; ctx.fill();
          ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(255,180,215,0.5)'; ctx.stroke();
          // light organ at the base of each fin
          const g = 0.55 + 0.45 * Math.sin(t * 1.4 + side);
          halo(ctx, side * 0.3 * r, -1.22 * r, r * 0.2, `rgba(120,200,255,${0.45 * g})`);
          dot(ctx, side * 0.3 * r, -1.22 * r, 2.4, `rgba(220,245,255,${g})`);
        }

        // mantle
        ctx.beginPath(); ctx.ellipse(0, -0.95 * r, 0.42 * r, 0.68 * r, 0, 0, TAU);
        const gr = ctx.createRadialGradient(0, -1.2 * r, 0, 0, -0.95 * r, 0.7 * r);
        gr.addColorStop(0, 'rgba(255,170,205,0.32)'); gr.addColorStop(1, 'rgba(160,60,120,0.08)');
        ctx.shadowColor = 'rgba(255,120,180,0.5)'; ctx.shadowBlur = r * 0.25;
        ctx.fillStyle = gr; ctx.fill(); ctx.shadowBlur = 0;
        ctx.lineWidth = 1.1; ctx.strokeStyle = 'rgba(255,190,220,0.5)'; ctx.stroke();
        skin(ctx, [-0.42 * r, -1.63 * r, 0.42 * r, -0.27 * r], t, { seed: 7, hue: 330, dot: '255,210,230', speck: 40, motes: 8 });
        for (const s of this.skin) dot(ctx, s.x * r, s.y * r, 0.7, `rgba(255,200,230,${0.1 + 0.15 * Math.max(0, Math.sin(t + s.f))})`);

        // large eyes
        for (const side of [-1, 1]) {
          const ex = side * 0.28 * r, ey = -0.45 * r;
          halo(ctx, ex, ey, 0.2 * r, 'rgba(120,200,255,0.3)');
          ctx.beginPath(); ctx.arc(ex, ey, 0.11 * r, 0, TAU);
          ctx.lineWidth = 1.3; ctx.strokeStyle = 'rgba(170,225,255,0.75)'; ctx.stroke();
          ctx.beginPath(); ctx.arc(ex, ey, 0.065 * r, 0, TAU);
          ctx.fillStyle = 'rgba(90,170,255,0.4)'; ctx.fill();
          dot(ctx, ex, ey, 2.4, 'rgba(255,255,255,0.95)');
        }
      }

      anchors(t) {
        const r = this.r, a = this.arms;
        return [
          { x: 0.6 * r, y: -1.35 * r, label: 'FIN' },
          { x: -0.3 * r, y: -1.22 * r, label: 'PHOTOPHORE' },
          { x: 0.28 * r, y: -0.45 * r, label: 'OCELLUS' },
          { x: 0, y: -1.3 * r, label: 'MANTLE' },
          { ...this.armPt(a[2], 0.5, t), label: 'CIRRI' },
          { x: (this.armPt(a[4], 0.75, t).x + this.armPt(a[5], 0.75, t).x) / 2, y: this.armPt(a[4], 0.72, t).y, label: 'WEB' },
          { ...this.armPt(a[6], 1, t), label: 'ARM-TIP' },
          { x: -0.3 * r, y: 1.4 * r, label: 'FILAMENT' },
        ];
      }
    }

    return VampireSquid;
  });
})(typeof window !== 'undefined' ? window.Specimen : null);
