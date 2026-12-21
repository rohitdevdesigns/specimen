/*! Specimen creature: manta-ray. Part of Specimen (https://github.com/rohitdevdesigns/specimen), MIT License, Copyright (c) 2026 Rohit Kumar. Loaded by specimen-scan.js. */
(function (S) {
  if (!S) return;
  S.define('manta-ray', ({ TAU, rand, lerp, clamp, clamp01, halo, dot, limb, normalAt, frac, hash, skin }) => {
    // Giant manta ray, seen from above: broad flapping wings, curled head fins, pale shoulder patches
    class MantaRay {
      constructor(r) {
        this.r = r; this.ph = rand(0, TAU);
        this.taxon = 'MOBULA';
        this.box = [-1.65, -1, 1.65, 1.75];
      }

      flap(t) { return Math.sin(t * 1.3 + this.ph); }
      wing(side, t) { // wing tip position: rises and sweeps back on the downstroke
        const r = this.r, f = this.flap(t);
        return { x: side * (1.55 - 0.12 * Math.abs(f)) * r, y: (0.15 + f * 0.22) * r };
      }

      draw(ctx, t) {
        const r = this.r, f = this.flap(t);
        halo(ctx, 0, 0.1 * r, 1.9 * r, 'rgba(120,170,255,0.09)');
        ctx.lineCap = 'round';

        // tail
        ctx.beginPath(); ctx.moveTo(0, 0.55 * r);
        ctx.quadraticCurveTo(Math.sin(t * 1.3) * 0.12 * r, 1.15 * r, Math.sin(t * 1.3 + 1) * 0.08 * r, 1.65 * r);
        ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(170,205,255,0.5)'; ctx.stroke();

        // body and wings as one diamond-like shape
        const L = this.wing(-1, t), R = this.wing(1, t);
        ctx.beginPath();
        ctx.moveTo(-0.32 * r, -0.62 * r);
        ctx.quadraticCurveTo(-0.9 * r, -0.45 * r - f * 0.08 * r, L.x, L.y);
        ctx.quadraticCurveTo(-0.85 * r, 0.25 * r + f * 0.1 * r, -0.22 * r, 0.6 * r);
        ctx.lineTo(0.22 * r, 0.6 * r);
        ctx.quadraticCurveTo(0.85 * r, 0.25 * r + f * 0.1 * r, R.x, R.y);
        ctx.quadraticCurveTo(0.9 * r, -0.45 * r - f * 0.08 * r, 0.32 * r, -0.62 * r);
        ctx.closePath();
        const gr = ctx.createRadialGradient(0, -0.1 * r, 0, 0, 0, 1.5 * r);
        gr.addColorStop(0, 'rgba(90,120,190,0.3)'); gr.addColorStop(1, 'rgba(60,90,160,0.12)');
        ctx.fillStyle = gr; ctx.fill();
        ctx.shadowColor = 'rgba(140,190,255,0.7)'; ctx.shadowBlur = r * 0.12;
        ctx.lineWidth = 1.3; ctx.strokeStyle = 'rgba(180,215,255,0.65)'; ctx.stroke(); ctx.shadowBlur = 0;
        skin(ctx, [-1.6 * r, -0.65 * r, 1.6 * r, 0.62 * r], t, { seed: 25, hue: 210, dot: '200,225,255', speck: 90, motes: 10, angle: 0.15 });

        // wing rays: faint lines out to the tips
        ctx.beginPath();
        for (const side of [-1, 1]) {
          const tip = this.wing(side, t);
          for (let i = 1; i < 6; i++) {
            const k = i / 6;
            ctx.moveTo(side * 0.3 * r, (-0.3 + k * 0.6) * r);
            ctx.quadraticCurveTo(side * 0.9 * r, lerp(-0.3, 0.3, k) * r + f * 0.05 * r, lerp(side * 0.9 * r, tip.x, 0.85), lerp((-0.3 + k * 0.6) * r, tip.y, 0.85));
          }
        }
        ctx.lineWidth = 0.5; ctx.strokeStyle = 'rgba(180,215,255,0.18)'; ctx.stroke();

        // pale shoulder patches
        for (const side of [-1, 1]) {
          ctx.beginPath(); ctx.ellipse(side * 0.55 * r, -0.18 * r, 0.28 * r, 0.12 * r, side * -0.5, 0, TAU);
          ctx.fillStyle = 'rgba(230,240,255,0.16)'; ctx.fill();
        }

        // curled head fins (cephalic lobes) and eyes on the sides of the head
        for (const side of [-1, 1]) {
          const curl = Math.sin(t * 0.9 + this.ph + side) * 0.05 * r;
          ctx.beginPath();
          ctx.moveTo(side * 0.3 * r, -0.62 * r);
          ctx.bezierCurveTo(side * 0.38 * r, -0.85 * r, side * 0.22 * r, -0.95 * r + curl, side * 0.14 * r, -0.82 * r);
          ctx.lineWidth = 2.4; ctx.strokeStyle = 'rgba(170,205,255,0.55)'; ctx.stroke();
          dot(ctx, side * 0.34 * r, -0.55 * r, 1.8, 'rgba(235,245,255,0.9)');
        }
        ctx.beginPath(); ctx.moveTo(-0.22 * r, -0.63 * r); ctx.quadraticCurveTo(0, -0.58 * r, 0.22 * r, -0.63 * r);
        ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(200,225,255,0.5)'; ctx.stroke(); // wide mouth
        for (const side of [-1, 1]) { // spiracles behind the eyes, white tips on the wings
          ctx.beginPath(); ctx.ellipse(side * 0.28 * r, -0.4 * r, 0.04 * r, 0.02 * r, side * 0.4, 0, TAU);
          ctx.lineWidth = 0.8; ctx.strokeStyle = 'rgba(200,225,255,0.45)'; ctx.stroke();
          const w = this.wing(side, t);
          halo(ctx, w.x, w.y, 0.12 * r, 'rgba(220,235,255,0.25)');
        }
      }

      anchors(t) {
        const r = this.r, R = this.wing(1, t);
        return [
          { x: -0.22 * r, y: -0.85 * r, label: 'CEPHALIC-FIN' },
          { x: R.x * 0.85, y: R.y, label: 'PECTORAL-FIN' },
          { x: -0.55 * r, y: -0.18 * r, label: 'SHOULDER-PATCH' },
          { x: 0.34 * r, y: -0.55 * r, label: 'EYE' },
          { x: 0, y: -0.6 * r, label: 'MOUTH' },
          { x: 0, y: 1.3 * r, label: 'TAIL' },
        ];
      }
    }

    return MantaRay;
  });
})(typeof window !== 'undefined' ? window.Specimen : null);
