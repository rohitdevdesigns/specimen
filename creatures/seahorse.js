/*! Specimen creature: seahorse. Part of Specimen (https://github.com/rohitdevdesigns/specimen), MIT License, Copyright (c) 2026 Rohit Kumar. Loaded by specimen-scan.js. */
(function (S) {
  if (!S) return;
  S.define('seahorse', ({ TAU, rand, lerp, clamp, clamp01, halo, dot, limb, normalAt, frac, hash, skin }) => {
    // Seahorse: upright ridged body, tube snout, crown, fluttering back fin and a curled tail
    class Seahorse {
      constructor(r) {
        this.r = r; this.ph = rand(0, TAU);
        this.taxon = 'HIPPOCAMPUS';
        this.box = [-0.8, -1.3, 0.5, 1.25];
      }

      // centre line from the crown (k=0) down to the tail tip (k=1), as points in r units
      spine(k, t) {
        const sway = Math.sin(t * 0.8 + this.ph) * 0.04;
        if (k < 0.62) {
          const a = k / 0.62; // head, neck and belly: an S-curve
          return { x: 0.12 * Math.sin(a * Math.PI * 1.25 - 0.4) + sway * a, y: -1.05 + a * 1.75 };
        }
        const a = (k - 0.62) / 0.38, ang = a * 4.2 + 0.2; // tail curls forward into a spiral
        const rr = 0.42 * (1 - a * 0.78);
        return { x: 0.05 + sway - 0.42 + Math.cos(ang) * rr, y: 0.7 + Math.sin(ang) * rr * 1.05 };
      }
      width(k) { return k < 0.1 ? 0.13 : k < 0.2 ? 0.09 : k < 0.62 ? 0.12 + 0.13 * Math.sin(((k - 0.2) / 0.42) * Math.PI) : 0.11 * (1 - (k - 0.62) / 0.38) + 0.015; }

      draw(ctx, t) {
        const r = this.r, P = (p) => [p.x * r, p.y * r];
        halo(ctx, 0, 0, 1.6 * r, 'rgba(255,200,120,0.08)');
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';

        const N = 70, pts = Array.from({ length: N + 1 }, (_, i) => this.spine(i / N, t));
        // body outline from the spine, offset to each side
        const side = (sgn) => pts.map((p, i) => {
          const n = normalAt(pts, i), w = this.width(i / N);
          return [(p.x + n.x * w * sgn) * r, (p.y + n.y * w * sgn) * r];
        });
        const A = side(1), B = side(-1);
        ctx.beginPath();
        A.forEach((q, i) => (i ? ctx.lineTo(...q) : ctx.moveTo(...q)));
        for (let i = B.length - 1; i >= 0; i--) ctx.lineTo(...B[i]);
        ctx.closePath();
        const gr = ctx.createLinearGradient(-0.4 * r, -1 * r, 0.4 * r, 1 * r);
        gr.addColorStop(0, 'rgba(255,215,140,0.35)'); gr.addColorStop(1, 'rgba(255,160,90,0.18)');
        ctx.fillStyle = gr; ctx.fill();
        ctx.shadowColor = 'rgba(255,200,120,0.6)'; ctx.shadowBlur = r * 0.12;
        ctx.lineWidth = 1.1; ctx.strokeStyle = 'rgba(255,225,170,0.65)'; ctx.stroke(); ctx.shadowBlur = 0;
        skin(ctx, [-0.8 * r, -1.3 * r, 0.5 * r, 1.25 * r], t, { seed: 26, hue: 40, span: 50, dot: '255,235,200', speck: 70, motes: 8, angle: 0.9 });

        // bony rings across the body and tail
        ctx.beginPath();
        for (let i = 8; i < N - 2; i += 3) { ctx.moveTo(...A[i]); ctx.lineTo(...B[i]); }
        ctx.lineWidth = 0.6; ctx.strokeStyle = 'rgba(255,230,180,0.28)'; ctx.stroke();
        for (let i = 8; i < N - 4; i += 3) dot(ctx, ...A[i], 1, 'rgba(255,235,190,0.45)'); // small spines

        // head: long tube snout pointing forward (left), eye and crown
        const h = P(pts[3]);
        ctx.beginPath();
        ctx.moveTo(h[0] - 0.05 * r, h[1] - 0.04 * r); ctx.lineTo(h[0] - 0.55 * r, h[1] + 0.06 * r);
        ctx.lineTo(h[0] - 0.55 * r, h[1] + 0.13 * r); ctx.lineTo(h[0] - 0.05 * r, h[1] + 0.12 * r);
        ctx.fillStyle = 'rgba(255,210,150,0.25)'; ctx.fill();
        ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(255,225,175,0.6)'; ctx.stroke();
        halo(ctx, h[0] - 0.02 * r, h[1] + 0.01 * r, 0.1 * r, 'rgba(255,230,170,0.3)');
        ctx.beginPath(); ctx.arc(h[0] - 0.02 * r, h[1] + 0.01 * r, 0.05 * r, 0, TAU);
        ctx.lineWidth = 1.1; ctx.strokeStyle = 'rgba(255,240,210,0.8)'; ctx.stroke();
        const c = P(pts[0]);
        ctx.beginPath();
        for (let i = 0; i < 5; i++) { ctx.moveTo(c[0] + (i - 2) * 0.04 * r, c[1] + 0.02 * r); ctx.lineTo(c[0] + (i - 2) * 0.05 * r, c[1] - (0.08 + (i % 2) * 0.05) * r); }
        ctx.lineWidth = 1.2; ctx.stroke();

        // dorsal fin on the back, fluttering fast
        const d0 = A[30], d1 = A[42];
        ctx.beginPath();
        for (let i = 0; i <= 10; i++) {
          const k = i / 10, x = lerp(d0[0], d1[0], k), y = lerp(d0[1], d1[1], k);
          const out = 0.2 * r * Math.sin(Math.PI * k) * (0.75 + 0.25 * Math.sin(t * 18 + k * 6));
          ctx.moveTo(x, y); ctx.lineTo(x + out, y - out * 0.15);
        }
        ctx.lineWidth = 0.8; ctx.strokeStyle = 'rgba(255,230,180,0.5)'; ctx.stroke();
        // small pectoral fin behind the head
        const pf = A[12];
        ctx.beginPath();
        for (let i = 0; i < 4; i++) { ctx.moveTo(...pf); ctx.lineTo(pf[0] + (0.1 + i * 0.02) * r, pf[1] + (i - 1) * 0.04 * r + Math.sin(t * 15 + i) * 0.01 * r); }
        ctx.stroke();
      }

      anchors(t) {
        const r = this.r, p = (k) => { const q = this.spine(k, t); return { x: q.x * r, y: q.y * r }; }, h = p(3 / 70);
        return [
          { x: h.x - 0.5 * r, y: h.y + 0.1 * r, label: 'SNOUT' },
          { ...p(0), label: 'CORONET' },
          { x: h.x - 0.02 * r, y: h.y + 0.01 * r, label: 'EYE' },
          { x: p(0.5).x + 0.3 * r, y: p(0.5).y, label: 'DORSAL-FIN' },
          { x: p(0.45).x - 0.2 * r, y: p(0.45).y, label: 'BROOD-POUCH' },
          { ...p(0.35), label: 'BONY-RINGS' },
          { ...p(0.9), label: 'PREHENSILE-TAIL' },
        ];
      }
    }

    return Seahorse;
  });
})(typeof window !== 'undefined' ? window.Specimen : null);
