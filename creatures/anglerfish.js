/*! Specimen creature: anglerfish. Part of Specimen (https://github.com/rohitdevdesigns/specimen), MIT License, Copyright (c) 2026 Rohit Kumar. Loaded by specimen-scan.js. */
(function (S) {
  if (!S) return;
  S.define('anglerfish', ({ TAU, rand, lerp, clamp, clamp01, halo, dot, limb, normalAt, frac, hash, skin }) => {
    class Anglerfish {
      constructor(r) {
        this.r = r; this.ph = rand(0, TAU);
        this.taxon = 'LOPHIIFORMES';
        this.box = [-1.85, -1.95, 1.95, 0.8];
        this.skin = [];
        while (this.skin.length < 26) {
          const x = rand(-0.75, 0.95), y = rand(-0.6, 0.6);
          if ((x - 0.1) ** 2 / 0.75 + y * y / 0.33 < 1) this.skin.push({ x, y, f: rand(0, TAU) });
        }
        this.dermal = [];
        while (this.dermal.length < 90) {
          const x = rand(-0.8, 1.0), y = rand(-0.7, 0.65);
          if ((x - 0.1) ** 2 / 0.8 + y * y / 0.36 < 1) this.dermal.push({ x, y });
        }
        this.bact = Array.from({ length: 26 }, () => ({ a: rand(0, TAU), s: rand(0.4, 1.4) * (Math.random() < 0.5 ? -1 : 1), d: rand(0, 1), f: rand(0, TAU) }));
      }

      rodPt(s, t) {
        const r = this.r, e = this.esca(t), sway = Math.sin(t * 1.3 + this.ph);
        const P = [{ x: -0.15 * r, y: -0.82 * r }, { x: -0.25 * r, y: -1.75 * r }, { x: -1.1 * r, y: (-1.95 + sway * 0.04) * r }, { x: e.x, y: e.y - 0.08 * r }];
        const q = 1 - s;
        return {
          x: q * q * q * P[0].x + 3 * q * q * s * P[1].x + 3 * q * s * s * P[2].x + s * s * s * P[3].x,
          y: q * q * q * P[0].y + 3 * q * q * s * P[1].y + 3 * q * s * s * P[2].y + s * s * s * P[3].y,
        };
      }

      esca(t) { return { x: -1.38 * this.r, y: (-1.45 + Math.sin(t * 0.9) * 0.06) * this.r }; }

      draw(ctx, t) {
        const r = this.r, sway = Math.sin(t * 1.3 + this.ph), e = this.esca(t);
        const glow = 0.75 + 0.25 * Math.sin(t * 2.3);
        const jaw = 0.04 * Math.sin(t * 0.6 + this.ph);

        // the lure lights the water and the fish's face
        halo(ctx, e.x, e.y, r * 1.7, `rgba(110,255,225,${0.2 * glow})`);
        ctx.lineCap = 'round';

        // caudal fin
        const tb = { x: 1.15 * r, y: 0.02 * r };
        const rays = [];
        for (let i = 0; i < 9; i++) {
          const a = -0.65 + (1.3 * i) / 8 + sway * 0.25;
          const len = 0.7 * r * (1 - 0.2 * Math.abs(i - 4) / 4);
          rays.push({ x: tb.x + Math.cos(a) * len, y: tb.y + Math.sin(a) * len });
        }
        ctx.beginPath(); ctx.moveTo(tb.x, tb.y);
        for (const p of rays) ctx.lineTo(p.x, p.y);
        ctx.closePath(); ctx.fillStyle = 'rgba(120,200,255,0.08)'; ctx.fill();
        ctx.beginPath();
        for (const p of rays) { ctx.moveTo(tb.x, tb.y); ctx.lineTo(p.x, p.y); }
        ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(170,220,255,0.38)'; ctx.stroke();
        // segmented ray joints
        for (const p of rays) for (const k of [0.33, 0.55, 0.75, 0.92]) dot(ctx, lerp(tb.x, p.x, k), lerp(tb.y, p.y, k), 0.8, 'rgba(200,235,255,0.4)');

        // body silhouette with rim light
        ctx.beginPath();
        ctx.moveTo(-1.0 * r, -0.3 * r);
        ctx.bezierCurveTo(-0.8 * r, -0.9 * r, 0.2 * r, -1.0 * r, 0.75 * r, -0.45 * r);
        ctx.quadraticCurveTo(1.05 * r, -0.2 * r, 1.15 * r, -0.05 * r);
        ctx.lineTo(1.15 * r, 0.1 * r);
        ctx.quadraticCurveTo(0.9 * r, 0.55 * r, 0.1 * r, 0.7 * r);
        ctx.bezierCurveTo(-0.5 * r, 0.72 * r, -1.0 * r, 0.55 * r, -1.12 * r, (0.25 + jaw) * r);
        ctx.lineTo(-0.55 * r, 0.02 * r);
        ctx.closePath();
        const bg = ctx.createRadialGradient(-0.9 * r, -0.9 * r, 0, -0.9 * r, -0.9 * r, 2.2 * r);
        bg.addColorStop(0, 'rgba(80,140,200,0.35)');
        bg.addColorStop(1, 'rgba(20,30,70,0.08)');
        ctx.fillStyle = bg; ctx.fill();
        ctx.shadowColor = 'rgba(120,220,255,0.8)';
        ctx.shadowBlur = r * 0.15;
        ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(170,220,255,0.55)'; ctx.stroke();
        ctx.shadowBlur = 0;

        // gill slit
        ctx.beginPath();
        ctx.moveTo(-0.1 * r, -0.35 * r);
        ctx.quadraticCurveTo(0.12 * r, 0, -0.05 * r, 0.3 * r);
        ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(170,220,255,0.2)'; ctx.stroke();

        // needle teeth
        // dermal texture: fine papillae across the skin
        for (const d of this.dermal) dot(ctx, d.x * r, d.y * r, 0.55, 'rgba(170,210,255,0.16)');
        // faint wrinkles behind the jaw
        ctx.beginPath();
        for (let i = 0; i < 4; i++) {
          ctx.moveTo((-0.5 + i * 0.07) * r, (0.15 + i * 0.03) * r);
          ctx.quadraticCurveTo((-0.35 + i * 0.07) * r, (0.32 + i * 0.03) * r, (-0.2 + i * 0.06) * r, (0.48 + i * 0.02) * r);
        }
        ctx.lineWidth = 0.6; ctx.strokeStyle = 'rgba(170,220,255,0.14)'; ctx.stroke();

        const teeth = (from, to, n, dir, base, extra, alpha = 0.75) => {
          for (let i = 0; i <= n; i++) {
            const f = i / n, bx = lerp(from.x, to.x, f) * r, by = lerp(from.y, to.y, f) * r;
            const len = r * (base + extra * (1 - f) * (i % 2 ? 0.6 : 1));
            ctx.beginPath();
            ctx.moveTo(bx - 0.015 * r, by);
            ctx.quadraticCurveTo(bx + dir.x * len * 0.5, by + dir.y * len * 0.6, bx + dir.x * len, by + dir.y * len);
            ctx.lineTo(bx + 0.015 * r, by);
            ctx.fillStyle = `rgba(240,250,255,${alpha})`;
            ctx.fill();
          }
        };
        // inner row of smaller, depressible teeth first, then the main fangs
        teeth({ x: -0.94, y: -0.24 }, { x: -0.6, y: 0.0 }, 12, { x: -0.3, y: 0.95 }, 0.035, 0.05, 0.4);
        teeth({ x: -1.04, y: 0.2 + jaw }, { x: -0.6, y: 0.03 }, 11, { x: -0.25, y: -0.97 }, 0.04, 0.07, 0.4);
        teeth({ x: -1.0, y: -0.3 }, { x: -0.55, y: 0.02 }, 9, { x: -0.24, y: 0.97 }, 0.07, 0.12);
        teeth({ x: -1.12, y: 0.25 + jaw }, { x: -0.55, y: 0.02 }, 8, { x: -0.2, y: -0.98 }, 0.08, 0.2);

        // eye
        halo(ctx, -0.6 * r, -0.48 * r, 0.14 * r, 'rgba(160,240,255,0.35)');
        ctx.beginPath(); ctx.arc(-0.6 * r, -0.48 * r, 0.07 * r, 0, TAU);
        ctx.lineWidth = 1.1; ctx.strokeStyle = 'rgba(210,245,255,0.7)'; ctx.stroke();
        dot(ctx, -0.6 * r, -0.48 * r, 1.8, 'rgba(255,255,255,0.95)');

        // dorsal spine fin
        ctx.beginPath();
        for (let i = 0; i < 4; i++) {
          const bx = (0.5 + i * 0.08) * r, by = (-0.62 + i * 0.05) * r, a = -1.2 + i * 0.12 + sway * 0.05;
          ctx.moveTo(bx, by); ctx.lineTo(bx + Math.cos(a) * 0.25 * r, by + Math.sin(a) * 0.25 * r);
        }
        ctx.strokeStyle = 'rgba(170,220,255,0.35)'; ctx.stroke();

        // pectoral fin
        const pb = { x: 0.05 * r, y: 0.2 * r }, pr = [];
        for (let i = 0; i < 7; i++) { const a = 0.35 + i * 0.15 + sway * 0.15; pr.push({ x: pb.x + Math.cos(a) * 0.5 * r, y: pb.y + Math.sin(a) * 0.5 * r }); }
        ctx.beginPath(); ctx.moveTo(pb.x, pb.y); for (const p of pr) ctx.lineTo(p.x, p.y); ctx.closePath();
        ctx.fillStyle = 'rgba(120,200,255,0.07)'; ctx.fill();
        ctx.beginPath(); for (const p of pr) { ctx.moveTo(pb.x, pb.y); ctx.lineTo(p.x, p.y); }
        ctx.strokeStyle = 'rgba(170,220,255,0.35)'; ctx.stroke();

        // lateral line, pulse travelling tail-ward
        for (let j = 0; j < 20; j++) {
          const s = j / 19, q = (1 - s) * (1 - s), c = 2 * (1 - s) * s, d = s * s;
          const x = (q * -0.45 + c * 0.3 + d * 1.08) * r, y = (q * -0.2 + c * -0.45 + d * -0.05) * r;
          const a = 0.2 + 0.8 * Math.max(0, Math.sin(t * 4 - j * 0.6)) ** 3;
          dot(ctx, x, y, 1.2, `rgba(130,255,230,${a})`);
        }

        // skin photophores
        for (const s of this.skin) dot(ctx, s.x * r, s.y * r, 0.9, `rgba(180,220,255,${0.12 + 0.2 * Math.max(0, Math.sin(t * 1.5 + s.f))})`);

        // illicium (fishing rod) and esca (lure)
        ctx.beginPath();
        ctx.moveTo(-0.15 * r, -0.82 * r);
        ctx.bezierCurveTo(-0.25 * r, -1.75 * r, -1.1 * r, (-1.95 + sway * 0.04) * r, e.x, e.y - 0.08 * r);
        ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(190,230,255,0.6)'; ctx.stroke();
        ctx.beginPath();
        for (let i = -1; i <= 1; i++) {
          ctx.moveTo(e.x, e.y + 0.05 * r);
          ctx.quadraticCurveTo(e.x + i * 0.05 * r, e.y + 0.14 * r, e.x + i * 0.08 * r + Math.sin(t * 2 + i) * 0.02 * r, e.y + 0.22 * r);
        }
        ctx.lineWidth = 0.8; ctx.strokeStyle = 'rgba(170,255,235,0.5)'; ctx.stroke();
        // rod segments
        for (let s = 0.12; s < 0.95; s += 0.12) { const p = this.rodPt(s, t); dot(ctx, p.x, p.y, 1.3, 'rgba(210,240,255,0.55)'); }

        halo(ctx, e.x, e.y, r * 0.45, `rgba(200,255,245,${0.55 * glow})`);
        ctx.beginPath(); ctx.ellipse(e.x, e.y, 0.065 * r, 0.075 * r, 0, 0, TAU);
        ctx.fillStyle = 'rgba(220,255,250,0.8)'; ctx.fill();
        // lens ring and window on the esca
        ctx.beginPath(); ctx.arc(e.x, e.y, 0.1 * r, 0, TAU);
        ctx.lineWidth = 0.8; ctx.strokeStyle = 'rgba(170,255,235,0.5)'; ctx.stroke();
        ctx.beginPath(); ctx.arc(e.x, e.y, 0.1 * r, -2.4, -0.7);
        ctx.lineWidth = 1.6; ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.stroke();
        dot(ctx, e.x, e.y, 2.5, 'rgba(255,255,255,1)');
        // symbiotic bacteria swirling around the lure
        for (const b of this.bact) {
          const a = b.a + t * b.s, rad = r * (0.13 + 0.12 * b.d);
          dot(ctx, e.x + Math.cos(a) * rad, e.y + Math.sin(a) * rad * 0.8, 1, `rgba(160,255,230,${0.3 + 0.5 * Math.max(0, Math.sin(t * 3 + b.f))})`);
        }
      }

      anchors(t) {
        const r = this.r, e = this.esca(t);
        return [
          { x: e.x, y: e.y, label: 'ESCA' },
          { x: -0.75 * r, y: -1.72 * r, label: 'ILLICIUM' },
          { x: -0.6 * r, y: -0.48 * r, label: 'EYE' },
          { x: -1.08 * r, y: 0.05 * r, label: 'FANG' },
          { x: 0.4 * r, y: -0.25 * r, label: 'LATERAL-LINE' },
          { x: 0.3 * r, y: 0.45 * r, label: 'PECTORAL-FIN' },
          { x: 1.6 * r, y: 0.1 * r, label: 'CAUDAL-FIN' },
          { x: 0.62 * r, y: -0.82 * r, label: 'DORSAL-SPINE' },
          { x: 0.1 * r, y: 0.35 * r, label: 'PHOTOPHORE' },
          { x: 0.02 * r, y: 0, label: 'GILL' },
        ];
      }
    }

    return Anglerfish;
  });
})(typeof window !== 'undefined' ? window.Specimen : null);
