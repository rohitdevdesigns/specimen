/*! Specimen creature: dumbo-octopus. Part of Specimen (https://github.com/rohitdevdesigns/specimen), MIT License, Copyright (c) 2026 Rohit Kumar. Loaded by specimen-scan.js. */
(function (S) {
  if (!S) return;
  S.define('dumbo-octopus', ({ TAU, rand, lerp, clamp, clamp01, halo, dot, limb, normalAt, frac, hash, skin }) => {
    class DumboOctopus {
      constructor(r) {
        this.r = r; this.ph = rand(0, TAU);
        this.taxon = 'GRIMPOTEUTHIS';
        this.box = [-1.3, -1.4, 1.3, 1.05];
        this.arms = Array.from({ length: 8 }, (_, i) => ({ u: -1 + (2 * i) / 7, off: rand(0, TAU) }));
        this.spots = Array.from({ length: 45 }, () => ({ a: rand(0, TAU), d: Math.sqrt(Math.random()), f: rand(0, TAU) }));
      }

      pulse(t) { return Math.sin(t * 1.5 + this.ph); }

      armPt(a, k, t) {
        const r = this.r, p = this.pulse(t), spread = 0.85 + 0.12 * p;
        return { x: a.u * (0.35 + k * 0.6) * r * spread + Math.sin(t * 1.3 + a.off + k * 3) * k * r * 0.05, y: 0.05 * r + k * (0.75 - 0.1 * p) * r * (1 - Math.abs(a.u) * 0.25) };
      }

      draw(ctx, t) {
        const r = this.r, flap = Math.sin(t * 2.4 + this.ph);
        halo(ctx, 0, -0.2 * r, 2 * r, 'rgba(255,170,200,0.1)');
        ctx.lineCap = 'round';

        // ear fins: the dumbo's flapping paddles
        for (const side of [-1, 1]) {
          ctx.save();
          ctx.translate(side * 0.5 * r, -0.78 * r);
          ctx.rotate(side * (-0.35 + flap * 0.4));
          ctx.beginPath();
          ctx.ellipse(side * 0.32 * r, 0, 0.36 * r, 0.17 * r, 0, 0, TAU);
          ctx.fillStyle = 'rgba(255,190,210,0.18)'; ctx.fill();
          ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(255,215,230,0.55)'; ctx.stroke();
          ctx.beginPath();
          for (let i = 1; i < 6; i++) { ctx.moveTo(side * 0.05 * r, 0); ctx.lineTo(side * (0.1 + i * 0.1) * r, (i - 3) * 0.04 * r); }
          ctx.lineWidth = 0.5; ctx.strokeStyle = 'rgba(255,225,235,0.25)'; ctx.stroke();
          ctx.restore();
        }

        // skirt of webbed arms
        const tips = this.arms.map((a) => this.armPt(a, 1, t));
        ctx.beginPath();
        ctx.moveTo(-0.55 * r, -0.1 * r);
        ctx.lineTo(tips[0].x, tips[0].y);
        for (let i = 1; i < 8; i++) {
          const p0 = tips[i - 1], p1 = tips[i];
          ctx.quadraticCurveTo((p0.x + p1.x) / 2, (p0.y + p1.y) / 2 - 0.12 * r, p1.x, p1.y);
        }
        ctx.lineTo(0.55 * r, -0.1 * r);
        ctx.closePath();
        const sk = ctx.createLinearGradient(0, -0.1 * r, 0, 0.8 * r);
        sk.addColorStop(0, 'rgba(255,190,215,0.24)'); sk.addColorStop(1, 'rgba(255,150,190,0.08)');
        ctx.fillStyle = sk; ctx.fill();
        ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(255,210,228,0.5)'; ctx.stroke();
        skin(ctx, [-1 * r, -0.1 * r, 1 * r, 0.85 * r], t, { seed: 8, hue: 340, dot: '255,225,235', speck: 40, motes: 8, angle: 1.57 });

        // arms inside the web, each lined with paired cirri
        for (const a of this.arms) {
          const p = Array.from({ length: 13 }, (_, i) => this.armPt(a, (i / 12) * 1.08, t));
          ctx.beginPath(); p.forEach((q, j) => (j ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)));
          ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(255,215,232,0.45)'; ctx.stroke();
          for (let j = 2; j < 12; j += 2) {
            const n = normalAt(p, j);
            dot(ctx, p[j].x + n.x * 2, p[j].y + n.y * 2, 0.8, 'rgba(255,240,245,0.5)');
            dot(ctx, p[j].x - n.x * 2, p[j].y - n.y * 2, 0.8, 'rgba(255,240,245,0.5)');
          }
        }

        // round head and mantle
        ctx.beginPath(); ctx.ellipse(0, -0.42 * r, 0.62 * r, 0.7 * r * (1 - 0.03 * this.pulse(t)), 0, 0, TAU);
        const gr = ctx.createRadialGradient(-0.15 * r, -0.75 * r, 0, 0, -0.42 * r, 0.75 * r);
        gr.addColorStop(0, 'rgba(255,225,235,0.45)'); gr.addColorStop(0.6, 'rgba(255,170,200,0.2)'); gr.addColorStop(1, 'rgba(220,120,170,0.08)');
        ctx.shadowColor = 'rgba(255,170,200,0.6)'; ctx.shadowBlur = r * 0.3;
        ctx.fillStyle = gr; ctx.fill(); ctx.shadowBlur = 0;
        ctx.lineWidth = 1.1; ctx.strokeStyle = 'rgba(255,220,232,0.55)'; ctx.stroke();
        skin(ctx, [-0.62 * r, -1.12 * r, 0.62 * r, 0.28 * r], t, { seed: 9, hue: 340, dot: '255,225,235', speck: 50, motes: 12 });
        for (const s of this.spots) {
          dot(ctx, Math.cos(s.a) * s.d * 0.55 * r, -0.42 * r + Math.sin(s.a) * s.d * 0.62 * r, 0.8, `rgba(255,230,240,${0.08 + 0.15 * Math.max(0, Math.sin(t + s.f))})`);
        }

        // big gentle eyes
        for (const side of [-1, 1]) {
          const ex = side * 0.27 * r, ey = -0.28 * r;
          halo(ctx, ex, ey, 0.17 * r, 'rgba(160,220,255,0.3)');
          ctx.beginPath(); ctx.arc(ex, ey, 0.1 * r, 0, TAU);
          ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(210,240,255,0.75)'; ctx.stroke();
          dot(ctx, ex, ey + 0.01 * r, 0.05 * r, 'rgba(120,190,255,0.45)');
          dot(ctx, ex - 0.03 * r, ey - 0.03 * r, 1.4, 'rgba(255,255,255,1)');
        }
        // siphon
        ctx.beginPath(); ctx.moveTo(-0.05 * r, -0.02 * r); ctx.quadraticCurveTo(0, 0.12 * r, 0.05 * r, -0.02 * r);
        ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(255,225,235,0.45)'; ctx.stroke();
      }

      anchors(t) {
        const r = this.r, a = this.arms;
        return [
          { x: 0.85 * r, y: -0.9 * r, label: 'FIN' },
          { x: -0.27 * r, y: -0.28 * r, label: 'OCELLUS' },
          { x: 0.1 * r, y: -0.85 * r, label: 'MANTLE' },
          { x: 0, y: 0.05 * r, label: 'SIPHON' },
          { ...this.armPt(a[2], 0.55, t), label: 'CIRRI' },
          { x: (this.armPt(a[4], 1, t).x + this.armPt(a[5], 1, t).x) / 2, y: this.armPt(a[4], 0.9, t).y, label: 'WEB' },
          { ...this.armPt(a[7], 1.05, t), label: 'ARM-TIP' },
        ];
      }
    }

    return DumboOctopus;
  });
})(typeof window !== 'undefined' ? window.Specimen : null);
