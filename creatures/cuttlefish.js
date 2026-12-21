/*! Specimen creature: cuttlefish. Part of Specimen (https://github.com/rohitdevdesigns/specimen), MIT License, Copyright (c) 2026 Rohit Kumar. Loaded by specimen-scan.js. */
(function (S) {
  if (!S) return;
  S.define('cuttlefish', ({ TAU, rand, lerp, clamp, clamp01, halo, dot, limb, normalAt, frac, hash, skin }) => {
    // Cuttlefish, seen from above: rippling skirt fin, W-shaped pupils, waves of colour passing over the skin
    class Cuttlefish {
      constructor(r) {
        this.r = r; this.ph = rand(0, TAU);
        this.taxon = 'SEPIA';
        this.box = [-0.8, -1.25, 0.75, 1.5];
        this.arms = Array.from({ length: 8 }, (_, i) => ({ u: -0.18 + (0.36 * i) / 7, len: rand(0.45, 0.6), off: rand(0, TAU) }));
        this.spots = Array.from({ length: 80 }, () => ({ u: rand(-0.9, 0.9), v: rand(0.03, 0.97), s: rand(0.8, 2.4) }));
      }

      half(v) { return this.r * 0.52 * Math.sin(Math.PI * clamp01(v) * 0.92 + 0.12); } // mantle, v 0 (back) to 1 (head end)
      vy(v) { return this.r * (-1.15 + v * 1.75); }

      draw(ctx, t) {
        const r = this.r;
        halo(ctx, 0, -0.2 * r, 1.6 * r, 'rgba(255,190,140,0.08)');
        ctx.lineCap = 'round';

        // arms and two feeding tentacles, held forward in a cone
        for (const a of this.arms) {
          limb(ctx, (k) => ({ x: a.u * r * (1 - k * 0.5) + Math.sin(t * 1.6 + a.off + k * 3) * k * r * 0.04, y: 0.85 * r + k * a.len * r }), 10, (k) => (1 - k) * r * 0.06 + 0.8, (k) => `rgba(255,210,170,${0.5 - 0.3 * k})`);
        }

        // the skirt fin running all the way round, rippling in waves
        ctx.beginPath();
        for (let i = 0; i <= 60; i++) {
          const v = i / 60, wave = Math.sin(v * 22 - t * 6) * 0.03 * r;
          ctx.lineTo(this.half(v) + 0.12 * r + wave, this.vy(v));
        }
        for (let i = 60; i >= 0; i--) {
          const v = i / 60, wave = Math.sin(v * 22 - t * 6 + 1) * 0.03 * r;
          ctx.lineTo(-this.half(v) - 0.12 * r - wave, this.vy(v));
        }
        ctx.closePath();
        ctx.fillStyle = 'rgba(255,200,160,0.1)'; ctx.fill();
        ctx.lineWidth = 0.9; ctx.strokeStyle = 'rgba(255,220,190,0.45)'; ctx.stroke();
        ctx.beginPath(); // fin rays across the skirt
        for (let i = 1; i < 60; i += 2) {
          const v = i / 60;
          for (const sd of [-1, 1]) { const x = sd * this.half(v); ctx.moveTo(x, this.vy(v)); ctx.lineTo(x + sd * (0.12 * r + Math.sin(v * 22 - t * 6 + (sd > 0 ? 0 : 1)) * 0.03 * r), this.vy(v)); }
        }
        ctx.lineWidth = 0.5; ctx.strokeStyle = 'rgba(255,225,200,0.25)'; ctx.stroke();

        // mantle
        ctx.beginPath();
        for (let i = 0; i <= 40; i++) { const v = i / 40; ctx.lineTo(this.half(v), this.vy(v)); }
        for (let i = 40; i >= 0; i--) { const v = i / 40; ctx.lineTo(-this.half(v), this.vy(v)); }
        ctx.closePath();
        ctx.fillStyle = 'rgba(255,190,150,0.16)'; ctx.fill();
        ctx.shadowColor = 'rgba(255,190,150,0.5)'; ctx.shadowBlur = r * 0.12;
        ctx.lineWidth = 1.1; ctx.strokeStyle = 'rgba(255,225,200,0.6)'; ctx.stroke(); ctx.shadowBlur = 0;
        skin(ctx, [-0.55 * r, this.vy(0), 0.55 * r, this.vy(1)], t, { seed: 24, hue: 170, span: 150, dot: '255,230,210', speck: 50, motes: 10, angle: 0 });
        // cuttlebone outline inside
        ctx.beginPath(); ctx.ellipse(0, this.vy(0.45), this.half(0.45) * 0.45, 0.72 * r, 0, 0, TAU);
        ctx.lineWidth = 0.6; ctx.strokeStyle = 'rgba(255,240,225,0.2)'; ctx.stroke();

        // passing-cloud display: dark-light bands sweep down the body over chromatophore spots
        for (const s of this.spots) {
          const band = 0.5 + 0.5 * Math.sin(s.v * 9 - t * 3.2 + s.u * 1.5);
          dot(ctx, s.u * this.half(s.v) * 0.9, this.vy(s.v), s.s * (0.5 + band * 0.7), `rgba(255,${(150 + band * 80) | 0},${(110 + band * 60) | 0},${0.15 + band * 0.4})`);
        }

        // head with W-shaped pupils
        ctx.beginPath(); ctx.ellipse(0, 0.72 * r, 0.42 * r, 0.22 * r, 0, 0, TAU);
        ctx.fillStyle = 'rgba(255,190,150,0.14)'; ctx.fill();
        ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(255,220,195,0.5)'; ctx.stroke();
        for (const side of [-1, 1]) {
          const ex = side * 0.34 * r, ey = 0.66 * r;
          halo(ctx, ex, ey, 0.15 * r, 'rgba(255,220,160,0.25)');
          ctx.beginPath(); ctx.ellipse(ex, ey, 0.11 * r, 0.08 * r, 0, 0, TAU);
          ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(255,235,210,0.7)'; ctx.stroke();
          const w = 0.07 * r;
          ctx.beginPath();
          ctx.moveTo(ex - w, ey - w * 0.35); ctx.lineTo(ex - w * 0.5, ey + w * 0.35); ctx.lineTo(ex, ey - w * 0.1); ctx.lineTo(ex + w * 0.5, ey + w * 0.35); ctx.lineTo(ex + w, ey - w * 0.35);
          ctx.lineWidth = 1.6; ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.stroke();
        }
      }

      anchors(t) {
        const r = this.r;
        return [
          { x: this.half(0.3) + 0.12 * r, y: this.vy(0.3), label: 'FIN' },
          { x: 0, y: this.vy(0.45) - 0.5 * r, label: 'CUTTLEBONE' },
          { x: -this.half(0.6) * 0.5, y: this.vy(0.6), label: 'CHROMATOPHORE' },
          { x: 0.34 * r, y: 0.66 * r, label: 'W-PUPIL' },
          { x: 0, y: this.vy(0.1), label: 'MANTLE' },
          { x: 0.08 * r, y: 1.3 * r, label: 'ARM' },
        ];
      }
    }

    return Cuttlefish;
  });
})(typeof window !== 'undefined' ? window.Specimen : null);
