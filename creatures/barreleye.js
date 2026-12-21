/*! Specimen creature: barreleye. Part of Specimen (https://github.com/rohitdevdesigns/specimen), MIT License, Copyright (c) 2026 Rohit Kumar. Loaded by specimen-scan.js. */
(function (S) {
  if (!S) return;
  S.define('barreleye', ({ TAU, rand, lerp, clamp, clamp01, halo, dot, limb, normalAt, frac, hash, skin }) => {
    // Barreleye: a transparent dome over the head, with green tube eyes that turn inside it
    class Barreleye {
      constructor(r) {
        this.r = r; this.ph = rand(0, TAU);
        this.taxon = 'MACROPINNA';
        this.box = [-1.25, -0.9, 1.75, 0.85];
      }

      // eyes swing between looking up and looking forward
      look(t) { return (0.5 + 0.5 * Math.sin(t * 0.5 + this.ph)) * 1.2; }

      draw(ctx, t) {
        const r = this.r, tail = Math.sin(t * 1.5 + this.ph) * 0.18, fin = Math.sin(t * 1.9 + this.ph);
        halo(ctx, -0.5 * r, -0.4 * r, 1.4 * r, 'rgba(90,255,170,0.08)');
        ctx.lineCap = 'round';

        // tail
        const tb = [1.2 * r, 0];
        ctx.beginPath();
        ctx.moveTo(...tb);
        ctx.lineTo(tb[0] + 0.45 * r, tb[1] - (0.35 - tail) * r);
        ctx.quadraticCurveTo(tb[0] + 0.3 * r, tb[1], tb[0] + 0.45 * r, tb[1] + (0.35 + tail) * r);
        ctx.closePath();
        ctx.fillStyle = 'rgba(120,180,255,0.08)'; ctx.fill();
        ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(170,210,255,0.4)'; ctx.stroke();
        ctx.beginPath(); // tail rays
        for (let i = 0; i < 9; i++) { const k = i / 8; ctx.moveTo(...tb); ctx.lineTo(tb[0] + lerp(0.45, 0.32, Math.sin(Math.PI * k)) * r, tb[1] + lerp(-(0.35 - tail), 0.35 + tail, k) * r); }
        ctx.lineWidth = 0.5; ctx.strokeStyle = 'rgba(180,215,255,0.3)'; ctx.stroke();

        // stout, dark body
        ctx.beginPath();
        ctx.moveTo(-1.15 * r, 0.05 * r);
        ctx.bezierCurveTo(-1.1 * r, -0.3 * r, -0.2 * r, -0.4 * r, 0.6 * r, -0.2 * r);
        ctx.quadraticCurveTo(1.05 * r, -0.08 * r, 1.22 * r, 0);
        ctx.quadraticCurveTo(1.05 * r, 0.12 * r, 0.6 * r, 0.26 * r);
        ctx.bezierCurveTo(-0.2 * r, 0.42 * r, -1.0 * r, 0.35 * r, -1.15 * r, 0.05 * r);
        const gr = ctx.createLinearGradient(0, -0.4 * r, 0, 0.4 * r);
        gr.addColorStop(0, 'rgba(60,90,150,0.25)'); gr.addColorStop(1, 'rgba(90,130,200,0.12)');
        ctx.fillStyle = gr; ctx.fill();
        ctx.shadowColor = 'rgba(140,190,255,0.7)'; ctx.shadowBlur = r * 0.1;
        ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(170,210,255,0.55)'; ctx.stroke();
        skin(ctx, [-1.15 * r, -0.4 * r, 1.22 * r, 0.42 * r], t, { seed: 16, hue: 210, dot: '170,210,255', speck: 40, motes: 6, angle: 1.3, gap: r * 0.08 });
        ctx.shadowBlur = 0;
        // scale pattern
        ctx.beginPath();
        for (let x = -0.4; x < 1.0; x += 0.14) for (let y = -0.15; y < 0.25; y += 0.12) { ctx.moveTo(x * r, y * r); ctx.arc(x * r - 0.05 * r, y * r, 0.05 * r, 0, Math.PI / 2); }
        ctx.lineWidth = 0.5; ctx.strokeStyle = 'rgba(170,210,255,0.12)'; ctx.stroke();

        // big wing-like pectoral fins
        ctx.beginPath();
        const pf = [-0.45 * r, 0.2 * r];
        for (let i = 0; i < 7; i++) { const a = 0.6 + i * 0.16 + fin * 0.15; ctx.moveTo(...pf); ctx.lineTo(pf[0] + Math.cos(a) * 0.55 * r, pf[1] + Math.sin(a) * 0.55 * r); }
        ctx.lineWidth = 0.7; ctx.strokeStyle = 'rgba(170,210,255,0.35)'; ctx.stroke();

        // the transparent shield over the head
        ctx.beginPath();
        ctx.moveTo(-1.12 * r, -0.08 * r);
        ctx.bezierCurveTo(-1.15 * r, -0.95 * r, 0.05 * r, -1.0 * r, 0.15 * r, -0.3 * r);
        ctx.fillStyle = 'rgba(150,255,200,0.05)'; ctx.fill();
        ctx.shadowColor = 'rgba(150,255,210,0.6)'; ctx.shadowBlur = r * 0.12;
        ctx.lineWidth = 1.1; ctx.strokeStyle = 'rgba(190,255,220,0.45)'; ctx.stroke();
        skin(ctx, [-1.15 * r, -1 * r, 0.15 * r, -0.08 * r], t, { seed: 17, hue: 140, span: 80, dot: '200,255,225', speck: 12, motes: 8, rim: 0.55, line: 'rgba(200,255,225,0.04)' });
        ctx.shadowBlur = 0;
        ctx.beginPath(); ctx.ellipse(-0.6 * r, -0.62 * r, 0.25 * r, 0.06 * r, -0.4, 0, TAU);
        ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fill();

        // green tubular eyes inside the shield, turning between up and forward
        const lk = this.look(t);
        for (const [dx, alpha] of [[0.06, 0.55], [0, 1]]) {
          const bx = (-0.5 + dx) * r, by = -0.32 * r, a = -Math.PI / 2 - lk; // up, then tilting forward (left)
          const ex = bx + Math.cos(a) * 0.32 * r, ey = by + Math.sin(a) * 0.32 * r;
          ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(ex, ey);
          ctx.lineWidth = 0.12 * r; ctx.strokeStyle = `rgba(80,230,140,${0.35 * alpha})`; ctx.stroke();
          ctx.lineWidth = 0.05 * r; ctx.strokeStyle = `rgba(170,255,200,${0.55 * alpha})`; ctx.stroke();
          halo(ctx, ex, ey, 0.16 * r, `rgba(90,255,160,${0.45 * alpha})`);
          dot(ctx, ex, ey, 0.05 * r, `rgba(210,255,225,${0.9 * alpha})`);
        }

        // nostrils that look like eyes, and a tiny mouth
        dot(ctx, -0.98 * r, -0.08 * r, 0.04 * r, 'rgba(200,230,255,0.6)');
        ctx.beginPath(); ctx.arc(-0.98 * r, -0.08 * r, 0.065 * r, 0, TAU);
        ctx.lineWidth = 0.8; ctx.strokeStyle = 'rgba(200,230,255,0.45)'; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-1.15 * r, 0.05 * r); ctx.lineTo(-1.03 * r, 0.08 * r);
        ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(200,230,255,0.5)'; ctx.stroke();
      }

      anchors(t) {
        const r = this.r, a = -Math.PI / 2 - this.look(t);
        return [
          { x: -0.5 * r + Math.cos(a) * 0.32 * r, y: -0.32 * r + Math.sin(a) * 0.32 * r, label: 'TUBULAR-EYE' },
          { x: -0.25 * r, y: -0.82 * r, label: 'SHIELD' },
          { x: -0.98 * r, y: -0.08 * r, label: 'NARIS' },
          { x: -1.12 * r, y: 0.06 * r, label: 'MOUTH' },
          { x: -0.2 * r, y: 0.55 * r, label: 'PECTORAL-FIN' },
          { x: 1.55 * r, y: 0, label: 'CAUDAL-FIN' },
          { x: 0.4 * r, y: 0, label: 'SCALES' },
        ];
      }
    }

    return Barreleye;
  });
})(typeof window !== 'undefined' ? window.Specimen : null);
