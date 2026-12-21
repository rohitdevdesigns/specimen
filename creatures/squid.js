/*! Specimen creature: squid. Part of Specimen (https://github.com/rohitdevdesigns/specimen), MIT License, Copyright (c) 2026 Rohit Kumar. Loaded by specimen-scan.js. */
(function (S) {
  if (!S) return;
  S.define('squid', ({ TAU, rand, lerp, clamp, clamp01, halo, dot, limb, normalAt, frac, hash, skin }) => {
    class Squid {
      constructor(r) {
        this.r = r; this.ph = rand(0, TAU);
        this.taxon = 'TEUTHIDA';
        this.box = [-0.7, -1.9, 0.7, 2.85];
        this.arms = Array.from({ length: 8 }, (_, i) => ({ u: -0.2 + (0.4 * i) / 7, len: rand(1.05, 1.45), off: rand(0, TAU) }));
        this.tents = [{ u: -0.07, len: 2.15, off: rand(0, TAU) }, { u: 0.07, len: 2.05, off: rand(0, TAU) }];
        this.chrom = Array.from({ length: 50 }, () => ({ u: rand(-0.85, 0.85), v: rand(0.08, 0.95), f: rand(0, TAU), s: rand(0.8, 2.6) }));
      }

      m(t) { return 1 + 0.06 * Math.sin(t * 1.4 + this.ph); }
      // mantle half-width; v = 0 at the tip, 1 at the collar
      hw(v, m) { return this.r * m * 0.47 * Math.sin(Math.PI * clamp01(v) * 0.8); }
      vy(v) { return -1.75 * this.r + v * 2 * this.r; }

      armPt(a, k, t) {
        const r = this.r;
        return { x: a.u * r * 1.1 + a.u * k * r * 0.6 + Math.sin(t * 2 + a.off + k * 3.4) * k * r * 0.2, y: r * 0.6 + k * a.len * r };
      }

      draw(ctx, t) {
        const r = this.r, m = this.m(t), flap = Math.sin(t * 2.6 + this.ph) * 0.1;
        halo(ctx, 0, -0.5 * r, 2.4 * r, 'rgba(90,200,255,0.14)');
        halo(ctx, 0, -0.7 * r, r, 'rgba(200,245,255,0.1)');
        ctx.lineCap = 'round';

        // buccal webbing between the arm bases
        ctx.beginPath();
        ctx.moveTo(-0.24 * r, 0.5 * r);
        for (const a of this.arms) { const p = this.armPt(a, 0.2, t); ctx.lineTo(p.x, p.y); }
        ctx.lineTo(0.24 * r, 0.5 * r);
        ctx.closePath();
        ctx.fillStyle = 'rgba(150,210,255,0.1)';
        ctx.fill();

        // eight arms with paired sucker rows
        for (const a of this.arms) {
          const w = (k) => (1 - k) * r * 0.085 + 0.8;
          const pts = limb(ctx, (k) => this.armPt(a, k, t), 20, w, (k) => `rgba(170,230,255,${0.55 - 0.4 * k})`);
          for (let i = 1; i < pts.length - 2; i += 2) {
            const n = normalAt(pts, i), k = i / 20, off = w(k) * 0.32, rad = Math.max(0.5, w(k) * 0.17);
            dot(ctx, pts[i].x + n.x * off, pts[i].y + n.y * off, rad, 'rgba(230,250,255,0.35)');
            dot(ctx, pts[i].x - n.x * off, pts[i].y - n.y * off, rad, 'rgba(230,250,255,0.35)');
          }
          const tip = pts[pts.length - 1];
          dot(ctx, tip.x, tip.y, 1.6, `rgba(140,255,240,${0.4 + 0.6 * Math.max(0, Math.sin(t * 3 + a.off))})`);
        }

        // two long feeding tentacles ending in sucker clubs
        for (const tn of this.tents) {
          const fn = (k) => this.armPt(tn, k, t);
          const pts = limb(ctx, fn, 32,
            (k) => (k > 0.8 ? r * 0.07 * Math.sin(((k - 0.8) / 0.2) * Math.PI) + 1.1 : 1.1),
            (k) => `rgba(170,230,255,${k > 0.8 ? 0.6 : 0.4})`);
          for (let i = 26; i < 32; i++) {
            const n = normalAt(pts, i);
            dot(ctx, pts[i].x + n.x * 2, pts[i].y + n.y * 2, 0.9, 'rgba(235,255,255,0.55)');
            dot(ctx, pts[i].x - n.x * 2, pts[i].y - n.y * 2, 0.9, 'rgba(235,255,255,0.55)');
          }
        }

        // fins with rays
        const f0 = { x: 0, y: -1.8 * r }, fc = { x: r * (0.8 + flap), y: -1.4 * r }, f1 = { x: 0.3 * r * m, y: -0.95 * r };
        ctx.beginPath();
        ctx.moveTo(f0.x, f0.y);
        ctx.quadraticCurveTo(fc.x, fc.y, f1.x, f1.y);
        ctx.lineTo(-f1.x, f1.y);
        ctx.quadraticCurveTo(-fc.x, fc.y, f0.x, f0.y);
        ctx.fillStyle = 'rgba(110,190,255,0.2)';
        ctx.fill();
        // iridescent fin edge
        const fe = ctx.createLinearGradient(-fc.x, 0, fc.x, 0);
        const sh = t * 40;
        fe.addColorStop(0, `hsla(${(190 + sh) % 360},100%,75%,0.6)`);
        fe.addColorStop(0.5, `hsla(${(280 + sh) % 360},100%,80%,0.5)`);
        fe.addColorStop(1, `hsla(${(160 + sh) % 360},100%,75%,0.6)`);
        ctx.lineWidth = 1.1;
        ctx.strokeStyle = fe;
        ctx.stroke();
        ctx.beginPath();
        for (let j = 1; j < 8; j++) {
          const s = j / 8, q = (1 - s) * (1 - s), c = 2 * (1 - s) * s, e = s * s;
          const x = q * f0.x + c * fc.x + e * f1.x, y = q * f0.y + c * fc.y + e * f1.y;
          ctx.moveTo(-x, y); ctx.lineTo(x, y);
        }
        ctx.strokeStyle = 'rgba(190,240,255,0.15)';
        ctx.stroke();

        // mantle
        ctx.beginPath();
        for (let i = 0; i <= 24; i++) { const v = i / 24; ctx.lineTo(this.hw(v, m), this.vy(v)); }
        for (let i = 24; i >= 0; i--) { const v = i / 24; ctx.lineTo(-this.hw(v, m), this.vy(v)); }
        ctx.closePath();
        const g = ctx.createLinearGradient(0, -1.75 * r, 0, 0.25 * r);
        g.addColorStop(0, 'rgba(150,220,255,0.22)');
        g.addColorStop(0.5, 'rgba(200,235,255,0.36)');
        g.addColorStop(1, 'rgba(110,160,255,0.28)');
        ctx.shadowColor = 'rgba(110,210,255,0.7)';
        ctx.shadowBlur = r * 0.3;
        ctx.fillStyle = g;
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = 'rgba(220,250,255,0.5)';
        ctx.stroke();

        // fine reticulated mesh across the mantle skin
        ctx.beginPath();
        for (let u = -0.8; u <= 0.81; u += 0.2) {
          for (let i = 1; i <= 24; i++) {
            const v = i / 24;
            i === 1 ? ctx.moveTo(u * this.hw(v, m), this.vy(v)) : ctx.lineTo(u * this.hw(v, m), this.vy(v));
          }
        }
        for (let v = 0.08; v < 0.99; v += 0.055) {
          const w = this.hw(v, m), y = this.vy(v);
          ctx.moveTo(-w, y);
          ctx.quadraticCurveTo(0, y + r * 0.05, w, y);
        }
        ctx.lineWidth = 0.5;
        ctx.strokeStyle = 'rgba(210,245,255,0.08)';
        ctx.stroke();

        // iridophore stripes shimmering down the dorsal side
        for (const side of [-1, 1]) {
          for (let j = 0; j < 30; j++) {
            const v0 = 0.06 + j * 0.03, v1 = v0 + 0.03;
            const hue = 170 + 60 * Math.sin(v0 * 7 - t * 2);
            ctx.beginPath();
            ctx.moveTo(side * this.hw(v0, m) * 0.28, this.vy(v0));
            ctx.lineTo(side * this.hw(v1, m) * 0.28, this.vy(v1));
            ctx.lineWidth = 1.2;
            ctx.strokeStyle = `hsla(${hue},100%,72%,0.28)`;
            ctx.stroke();
          }
        }

        // gladius (internal pen)
        ctx.beginPath();
        ctx.moveTo(0, -1.72 * r); ctx.lineTo(0, 0.2 * r);
        ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(0, -0.8 * r, 0.06 * r, 0.8 * r, 0, 0, TAU);
        ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.stroke();

        // pulsing chromatophores
        for (const c of this.chrom) {
          const rad = c.s * (0.5 + 0.7 * Math.max(0, Math.sin(t * 1.3 + c.f)));
          dot(ctx, c.u * this.hw(c.v, m) * 0.9, this.vy(c.v), rad, 'rgba(255,140,110,0.28)');
        }

        // ventral photophore rows, light travelling down the body
        for (const side of [-1, 1]) {
          for (let j = 0; j < 14; j++) {
            const v = 0.12 + j * 0.06;
            const a = 0.25 + 0.75 * Math.max(0, Math.sin(t * 3 - v * 9)) ** 2;
            dot(ctx, side * this.hw(v, m) * 0.62, this.vy(v), 1.3, `rgba(120,255,230,${a})`);
          }
        }

        // mantle collar
        ctx.beginPath();
        ctx.ellipse(0, 0.25 * r, 0.28 * r * m, 0.05 * r, 0, 0, TAU);
        ctx.strokeStyle = 'rgba(220,250,255,0.35)'; ctx.stroke();

        // head
        ctx.beginPath();
        ctx.ellipse(0, 0.42 * r, 0.26 * r, 0.2 * r, 0, 0, TAU);
        const hg = ctx.createRadialGradient(0, 0.4 * r, 0, 0, 0.42 * r, 0.26 * r);
        hg.addColorStop(0, 'rgba(210,240,255,0.45)');
        hg.addColorStop(1, 'rgba(120,180,255,0.1)');
        ctx.fillStyle = hg; ctx.fill();

        // siphon
        ctx.beginPath();
        ctx.moveTo(-0.07 * r, 0.28 * r);
        ctx.quadraticCurveTo(0, 0.56 * r, 0.07 * r, 0.28 * r);
        ctx.strokeStyle = 'rgba(220,250,255,0.4)'; ctx.stroke();

        // eyes
        for (const side of [-1, 1]) {
          const ex = side * 0.23 * r, ey = 0.4 * r;
          halo(ctx, ex, ey, 0.18 * r, 'rgba(160,240,255,0.35)');
          ctx.beginPath(); ctx.arc(ex, ey, 0.085 * r, 0, TAU);
          ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(210,245,255,0.7)'; ctx.stroke();
          ctx.beginPath(); ctx.arc(ex, ey, 0.05 * r, 0, TAU);
          ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(120,220,255,0.6)'; ctx.stroke();
          // iris striations
          ctx.beginPath();
          for (let i = 0; i < 14; i++) {
            const a = (i / 14) * TAU;
            ctx.moveTo(ex + Math.cos(a) * 0.052 * r, ey + Math.sin(a) * 0.052 * r);
            ctx.lineTo(ex + Math.cos(a) * 0.08 * r, ey + Math.sin(a) * 0.08 * r);
          }
          ctx.lineWidth = 0.6; ctx.strokeStyle = 'rgba(170,240,255,0.45)'; ctx.stroke();
          dot(ctx, ex, ey, 2.2, 'rgba(255,255,255,0.95)');
          dot(ctx, ex - 0.02 * r, ey - 0.025 * r, 1, 'rgba(255,255,255,1)');
        }
      }

      anchors(t) {
        const r = this.r, m = this.m(t), c = this.chrom[0];
        return [
          { x: 0.45 * r, y: -1.4 * r, label: 'FIN' },
          { x: this.hw(0.6, m) * 0.62, y: this.vy(0.6), label: 'PHOTOPHORE' },
          { x: c.u * this.hw(c.v, m) * 0.9, y: this.vy(c.v), label: 'CHROMATOPHORE' },
          { x: 0, y: -1.2 * r, label: 'GLADIUS' },
          { x: 0.28 * r, y: 0.25 * r, label: 'MANTLE-COLLAR' },
          { x: -0.23 * r, y: 0.4 * r, label: 'OCELLUS' },
          { x: 0, y: 0.5 * r, label: 'SIPHON' },
          { ...this.armPt(this.arms[6], 0.7, t), label: 'SUCKER' },
          { ...this.armPt(this.tents[0], 0.92, t), label: 'CLUB' },
          { ...this.armPt(this.arms[1], 1, t), label: 'ARM-TIP' },
        ];
      }
    }

    return Squid;
  });
})(typeof window !== 'undefined' ? window.Specimen : null);
