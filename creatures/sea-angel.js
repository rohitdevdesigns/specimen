/*! Specimen creature: sea-angel. Part of Specimen (https://github.com/rohitdevdesigns/specimen), MIT License, Copyright (c) 2026 Rohit Kumar. Loaded by specimen-scan.js. */
(function (S) {
  if (!S) return;
  S.define('sea-angel', ({ TAU, rand, lerp, clamp, clamp01, halo, dot, limb, normalAt, frac, hash, skin }) => {
    // Sea angel: a clear little body with an orange heart, rowing with two wings
    class SeaAngel {
      constructor(r) {
        this.r = r; this.ph = rand(0, TAU);
        this.taxon = 'CLIONE';
        this.box = [-1.1, -1.3, 1.05, 1.2];
        this.specks = Array.from({ length: 30 }, () => ({ y: rand(-0.6, 0.8), u: rand(-1, 1), f: rand(0, TAU) }));
      }

      beat(t) { return Math.sin(t * 3.2 + this.ph); }
      half(y) { // body half-width along its length (y from -0.95 head to 1.05 tail)
        const r = this.r, k = (y + 0.95) / 2;
        return r * (k < 0.2 ? 0.2 + k * 0.6 : 0.32 * Math.sin(Math.PI * Math.min(1, (k - 0.05) / 0.95)) + 0.02);
      }

      draw(ctx, t) {
        const r = this.r, b = this.beat(t), bob = b * 0.04 * r;
        ctx.save(); ctx.translate(0, -bob);
        halo(ctx, 0, 0.1 * r, 1.4 * r, 'rgba(150,200,255,0.09)');
        ctx.lineCap = 'round';

        // two wings (parapodia) rowing up and down, seen from the front
        for (const side of [-1, 1]) {
          const lift = b * 0.55;
          ctx.save(); ctx.translate(side * 0.18 * r, -0.42 * r); ctx.rotate(side * (-0.2 - lift));
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.bezierCurveTo(side * 0.35 * r, -0.32 * r, side * 0.8 * r, -0.2 * r, side * 0.78 * r, 0.04 * r);
          ctx.bezierCurveTo(side * 0.7 * r, 0.22 * r, side * 0.3 * r, 0.2 * r, 0, 0.08 * r);
          ctx.closePath();
          ctx.fillStyle = 'rgba(170,215,255,0.14)'; ctx.fill();
          ctx.shadowColor = 'rgba(170,220,255,0.6)'; ctx.shadowBlur = r * 0.08;
          ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(210,235,255,0.6)'; ctx.stroke(); ctx.shadowBlur = 0;
          skin(ctx, [Math.min(0, side * 0.8 * r), -0.32 * r, Math.max(0, side * 0.8 * r), 0.22 * r], t, { seed: 20 + side, hue: 190, speck: 14, motes: 4, rim: 0.5 });
          ctx.beginPath();
          for (let i = 1; i < 5; i++) { ctx.moveTo(side * 0.05 * r, 0.03 * r); ctx.quadraticCurveTo(side * 0.35 * r, (-0.15 + i * 0.05) * r, side * (0.55 + i * 0.05) * r, (-0.12 + i * 0.06) * r); }
          ctx.lineWidth = 0.5; ctx.strokeStyle = 'rgba(210,235,255,0.25)'; ctx.stroke();
          ctx.restore();
        }

        // glassy body
        ctx.beginPath();
        for (let y = -0.95; y <= 1.05; y += 0.05) ctx.lineTo(this.half(y), y * r);
        for (let y = 1.05; y >= -0.95; y -= 0.05) ctx.lineTo(-this.half(y), y * r);
        ctx.closePath();
        const gr = ctx.createLinearGradient(0, -0.9 * r, 0, 1 * r);
        gr.addColorStop(0, 'rgba(210,235,255,0.16)'); gr.addColorStop(1, 'rgba(150,200,255,0.06)');
        ctx.fillStyle = gr; ctx.fill();
        ctx.shadowColor = 'rgba(180,220,255,0.6)'; ctx.shadowBlur = r * 0.1;
        ctx.lineWidth = 1.1; ctx.strokeStyle = 'rgba(215,235,255,0.6)'; ctx.stroke(); ctx.shadowBlur = 0;
        skin(ctx, [-0.34 * r, -0.95 * r, 0.34 * r, 1.05 * r], t, { seed: 19, hue: 200, speck: 30, motes: 14, angle: 0 });
        for (const s of this.specks) dot(ctx, s.u * this.half(s.y) * 0.8, s.y * r, 0.7, `rgba(220,240,255,${0.15 + 0.2 * Math.max(0, Math.sin(t + s.f))})`);

        // the orange-red gut glowing in the middle: its signature
        halo(ctx, 0, 0.15 * r, 0.45 * r, 'rgba(255,120,70,0.28)');
        ctx.beginPath(); ctx.ellipse(0, 0.12 * r, 0.12 * r, 0.32 * r, 0, 0, TAU);
        ctx.fillStyle = 'rgba(255,140,80,0.55)'; ctx.fill();
        ctx.beginPath(); ctx.ellipse(0, -0.25 * r, 0.06 * r, 0.1 * r, 0, 0, TAU);
        ctx.fillStyle = 'rgba(255,170,110,0.45)'; ctx.fill();

        // head with two small horn-like tentacles
        for (const side of [-1, 1]) {
          ctx.beginPath(); ctx.moveTo(side * 0.08 * r, -0.92 * r); ctx.quadraticCurveTo(side * 0.14 * r, -1.08 * r, side * 0.1 * r, -1.13 * r);
          ctx.lineWidth = 1.4; ctx.strokeStyle = 'rgba(220,240,255,0.6)'; ctx.stroke();
          dot(ctx, side * 0.07 * r, -0.78 * r, 1.4, 'rgba(255,180,120,0.8)');
        }
        ctx.restore();
      }

      anchors(t) {
        const r = this.r, bob = this.beat(t) * 0.04 * r;
        return [
          { x: -0.75 * r, y: -0.45 * r - bob - this.beat(t) * 0.3 * r, label: 'PARAPODIUM' },
          { x: 0, y: 0.12 * r - bob, label: 'GUT' },
          { x: 0, y: -0.85 * r - bob, label: 'HEAD' },
          { x: 0.12 * r, y: -1.1 * r - bob, label: 'CEPHALIC-TENTACLE' },
          { x: 0, y: 0.95 * r - bob, label: 'TAIL' },
          { x: -0.2 * r, y: 0.5 * r - bob, label: 'BODY-WALL' },
        ];
      }
    }

    return SeaAngel;
  });
})(typeof window !== 'undefined' ? window.Specimen : null);
