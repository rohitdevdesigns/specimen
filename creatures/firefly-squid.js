/*! Specimen creature: firefly-squid. Part of Specimen (https://github.com/rohitdevdesigns/specimen), MIT License, Copyright (c) 2026 Rohit Kumar. Loaded by specimen-scan.js. */
(function (S) {
  if (!S) return;
  S.define('firefly-squid', ({ TAU, rand, lerp, clamp, clamp01, halo, dot, limb, normalAt, frac, hash, skin }) => {
    // Firefly squid: small and stubby, a dark body carpeted in blue light, flashing organs on two arm tips
    class FireflySquid {
      constructor(r) {
        this.r = r; this.ph = rand(0, TAU);
        this.taxon = 'WATASENIA';
        this.box = [-0.8, -1.15, 0.8, 1.95];
        // arms: index 0 and 7 are the fourth pair, longer and tipped with three big light organs
        this.arms = Array.from({ length: 8 }, (_, i) => ({ u: -0.22 + (0.44 * i) / 7, len: i === 0 || i === 7 ? rand(0.95, 1.05) : rand(0.62, 0.8), off: rand(0, TAU), lit: i === 0 || i === 7 }));
        this.tents = [{ u: -0.06, len: 1.3, off: rand(0, TAU) }, { u: 0.06, len: 1.22, off: rand(0, TAU) }];
        // photophores scattered in loose rows over mantle and head
        this.lights = [];
        for (let row = 0; row < 15; row++) {
          const v = 0.05 + row * 0.066;
          for (let c = 0; c < 9; c++) this.lights.push({ v: v + rand(-0.02, 0.02), u: -0.85 + c * 0.21 + rand(-0.05, 0.05), s: rand(1, 1.9), f: rand(0, TAU) });
        }
        this.headLights = Array.from({ length: 26 }, () => ({ a: rand(0, TAU), d: Math.sqrt(Math.random()), s: rand(0.9, 1.6), f: rand(0, TAU) }));
      }

      m(t) { return 1 + 0.07 * Math.sin(t * 1.8 + this.ph); }
      // stubby rounded mantle: v = 0 at the tip, 1 at the collar
      hw(v, m) { v = clamp01(v); return this.r * m * 0.46 * Math.sin(Math.min(1, v * 1.7) * Math.PI / 2) ** 0.75 * (1 - 0.12 * Math.max(0, v - 0.75) / 0.25); }
      vy(v) { return this.r * (-1.05 + v * 1.25); }

      armPt(a, k, t) {
        const r = this.r;
        return { x: a.u * r * 1.2 + a.u * k * r * 1.1 + Math.sin(t * 2.3 + a.off + k * 3.6) * k * r * 0.12, y: r * 0.55 + k * a.len * r };
      }

      draw(ctx, t) {
        const r = this.r, m = this.m(t);
        halo(ctx, 0, -0.1 * r, 1.9 * r, 'rgba(40,110,255,0.18)');
        ctx.lineCap = 'round';

        // two thin feeding tentacles with small clubs
        for (const tn of this.tents) {
          const pts = limb(ctx, (k) => this.armPt(tn, k, t), 26, (k) => (k > 0.85 ? r * 0.035 * Math.sin(((k - 0.85) / 0.15) * Math.PI) + 0.8 : 0.8), () => 'rgba(110,160,255,0.38)');
          for (let i = 23; i < 27; i++) dot(ctx, pts[i].x, pts[i].y, 0.8, 'rgba(150,200,255,0.5)');
        }

        // short arms, the fourth pair longer
        for (const a of this.arms) {
          const pts = limb(ctx, (k) => this.armPt(a, k, t), 16, (k) => (1 - k) * r * 0.07 + 0.8, (k) => `rgba(90,130,230,${0.55 - 0.3 * k})`);
          for (let i = 2; i < pts.length - 2; i += 3) dot(ctx, pts[i].x, pts[i].y, 1, `rgba(80,160,255,${0.3 + 0.5 * Math.max(0, Math.sin(t * 2 - i * 0.4 + a.off))})`);
        }

        // small fins at the very tip
        const flap = Math.sin(t * 3.2 + this.ph) * 0.06, ft = this.vy(0), fb = this.vy(0.3);
        // a small rhombus fin on each side near the tip
        ctx.beginPath();
        for (const side of [-1, 1]) {
          ctx.moveTo(0, ft + 0.02 * r);
          ctx.lineTo(side * (0.42 + flap) * r, ft + 0.2 * r);
          ctx.lineTo(side * this.hw(0.3, m) * 0.9, fb);
        }
        ctx.fillStyle = 'rgba(60,100,210,0.16)'; ctx.fill();
        ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(120,170,255,0.45)'; ctx.stroke();

        // dark, stubby mantle: the lights carry it, not the body
        ctx.beginPath();
        for (let i = 0; i <= 24; i++) { const v = i / 24; ctx.lineTo(this.hw(v, m), this.vy(v)); }
        for (let i = 24; i >= 0; i--) { const v = i / 24; ctx.lineTo(-this.hw(v, m), this.vy(v)); }
        ctx.closePath();
        const g = ctx.createLinearGradient(0, this.vy(0), 0, this.vy(1));
        g.addColorStop(0, 'rgba(40,70,160,0.22)'); g.addColorStop(1, 'rgba(30,50,130,0.14)');
        ctx.fillStyle = g; ctx.fill();
        ctx.shadowColor = 'rgba(70,140,255,0.7)'; ctx.shadowBlur = r * 0.15;
        ctx.lineWidth = 1.1; ctx.strokeStyle = 'rgba(110,160,255,0.5)'; ctx.stroke();
        skin(ctx, [-0.5 * r, this.vy(0), 0.5 * r, this.vy(1)], t, { seed: 5, hue: 215, dot: '150,200,255', speck: 30, motes: 10, angle: 1.57, line: 'rgba(140,190,255,0.09)' });
        ctx.shadowBlur = 0;

        // big head
        const hy = 0.36 * r;
        ctx.beginPath(); ctx.ellipse(0, hy, 0.4 * r, 0.27 * r, 0, 0, TAU);
        ctx.fillStyle = 'rgba(40,70,160,0.2)'; ctx.fill();
        ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(110,160,255,0.45)'; ctx.stroke();

        // the light show: photophores pulse in slow waves down the body
        for (const l of this.lights) {
          const w = this.hw(l.v, m);
          if (Math.abs(l.u) > 0.92) continue;
          const x = l.u * w, y = this.vy(l.v);
          const a = 0.25 + 0.75 * Math.max(0, Math.sin(t * 1.7 - l.v * 7 + l.f * 0.25)) ** 2;
          if (a > 0.65) halo(ctx, x, y, r * 0.07, `rgba(40,130,255,${0.5 * a})`);
          dot(ctx, x, y, l.s, `rgba(${lerp(70, 190, a) | 0},${lerp(150, 225, a) | 0},255,${a})`);
        }
        for (const l of this.headLights) {
          const a = 0.3 + 0.7 * Math.max(0, Math.sin(t * 2 + l.f)) ** 2;
          dot(ctx, Math.cos(l.a) * l.d * 0.34 * r, hy + Math.sin(l.a) * l.d * 0.2 * r, l.s, `rgba(80,160,255,${a})`);
        }

        // eyes ringed with light organs
        for (const side of [-1, 1]) {
          const ex = side * 0.24 * r, ey = hy - 0.02 * r;
          halo(ctx, ex, ey, 0.2 * r, 'rgba(60,150,255,0.3)');
          ctx.beginPath(); ctx.arc(ex, ey, 0.12 * r, 0, TAU);
          ctx.fillStyle = 'rgba(20,40,110,0.25)'; ctx.fill();
          ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(150,200,255,0.7)'; ctx.stroke();
          dot(ctx, ex, ey, 0.05 * r, 'rgba(120,200,255,0.5)');
          dot(ctx, ex - 0.03 * r, ey - 0.03 * r, 1.4, 'rgba(255,255,255,0.95)');
          for (let i = 0; i < 5; i++) {
            const a = Math.PI * (0.15 + i * 0.175), x = ex + Math.cos(a) * 0.15 * r, y = ey + Math.sin(a) * 0.15 * r;
            dot(ctx, x, y, 1.7, `rgba(120,200,255,${0.55 + 0.45 * Math.sin(t * 3 + i)})`);
          }
        }

        // siphon
        ctx.beginPath(); ctx.moveTo(-0.05 * r, 0.16 * r); ctx.quadraticCurveTo(0, 0.32 * r, 0.05 * r, 0.16 * r);
        ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(130,180,255,0.45)'; ctx.stroke();

        // three big organs on each fourth arm: the bright flash it's named for
        for (const a of this.arms.filter((x) => x.lit)) {
          const flash = 0.45 + 0.55 * Math.max(0, Math.sin(t * 2.1 + a.off)) ** 4;
          for (const k of [0.78, 0.89, 1]) {
            const p = this.armPt(a, k, t);
            halo(ctx, p.x, p.y, r * 0.2 * flash, `rgba(50,140,255,${0.55 * flash})`);
            dot(ctx, p.x, p.y, 2.6, `rgba(210,235,255,${flash})`);
          }
        }
      }

      anchors(t) {
        const r = this.r, m = this.m(t), l = this.lights[66];
        return [
          { ...this.armPt(this.arms[7], 0.89, t), label: 'ARM-LIGHT' },
          { x: l.u * this.hw(l.v, m), y: this.vy(l.v), label: 'PHOTOPHORE' },
          { x: -0.24 * r + Math.cos(Math.PI * 0.5) * 0.15 * r, y: 0.34 * r + 0.15 * r, label: 'EYE-LIGHT' },
          { x: 0.24 * r, y: 0.34 * r, label: 'OCELLUS' },
          { x: 0.36 * r, y: this.vy(0) + 0.2 * r, label: 'FIN' },
          { x: 0, y: this.vy(0.2), label: 'MANTLE' },
          { x: 0, y: 0.24 * r, label: 'SIPHON' },
          { ...this.armPt(this.tents[0], 0.95, t), label: 'CLUB' },
          { ...this.armPt(this.arms[3], 0.8, t), label: 'ARM' },
        ];
      }
    }

    return FireflySquid;
  });
})(typeof window !== 'undefined' ? window.Specimen : null);
