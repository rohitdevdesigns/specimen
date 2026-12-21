/*! Specimen creature: comb-jelly. Part of Specimen (https://github.com/rohitdevdesigns/specimen), MIT License, Copyright (c) 2026 Rohit Kumar. Loaded by specimen-scan.js. */
(function (S) {
  if (!S) return;
  S.define('comb-jelly', ({ TAU, rand, lerp, clamp, clamp01, halo, dot, limb, normalAt, frac, hash, skin }) => {
    class CombJelly {
      constructor(r) {
        this.r = r; this.ph = rand(0, TAU);
        this.taxon = 'CTENOPHORA';
        this.box = [-1.65, -1.65, 1.65, 3];
        this.tent = [-1, 1].map((side) => ({ side, off: rand(0, TAU) }));
        this.gut = Array.from({ length: 28 }, () => ({ u: rand(-1, 1), f: rand(0, 1), s: rand(0.6, 1.4) }));
      }

      geo(t) {
        const b = 1 + 0.035 * Math.sin(t * 1.1 + this.ph), r = this.r;
        return { rx: r * 0.62 * b, ry: r / b, cy: -0.45 * r };
      }

      tentPt(tn, k, t) {
        const r = this.r;
        // trail outward and down in a long, slowly waving arc (never crossing back under the body)
        return { x: tn.side * (r * 0.35 + Math.sin(k * 1.6) * r * 0.9 + Math.sin(t * 0.8 + tn.off + k * 5) * k * r * 0.22), y: -0.3 * r + k * r * 3.2 };
      }

      combPt(i, s, t, g) {
        const phi = (i / 8) * TAU + t * 0.25;
        return { x: Math.cos(phi) * g.rx * Math.sin(s * Math.PI) * 0.97, y: g.cy - g.ry * Math.cos(s * Math.PI), depth: Math.sin(phi) };
      }

      draw(ctx, t) {
        const r = this.r, g = this.geo(t), { rx, ry, cy } = g;
        halo(ctx, 0, cy, 2.4 * r, 'rgba(120,150,255,0.13)');
        ctx.lineCap = 'round';

        // tentacles fringed with tentillae
        for (const tn of this.tent) {
          ctx.beginPath();
          for (let s = 0; s <= 40; s++) { const p = this.tentPt(tn, s / 40, t); s ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); }
          ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(190,220,255,0.32)'; ctx.stroke();
          ctx.beginPath();
          const ends = [];
          for (let k = 0.12; k < 0.97; k += 0.035) {
            const p = this.tentPt(tn, k, t), len = r * 0.2 * (1 - k * 0.45), wob = Math.sin(t * 2.2 + k * 25 + tn.off);
            const e = { x: p.x + tn.side * len * (0.5 + 0.3 * wob), y: p.y + len * 0.8 };
            ctx.moveTo(p.x, p.y);
            ctx.quadraticCurveTo(p.x + tn.side * len * 0.6, p.y + len * 0.2, e.x, e.y);
            ends.push(e);
          }
          ctx.lineWidth = 0.7; ctx.strokeStyle = 'rgba(200,225,255,0.18)'; ctx.stroke();
          for (const e of ends) dot(ctx, e.x, e.y, 0.8, 'rgba(220,240,255,0.45)'); // colloblast beads
        }

        // body
        ctx.beginPath();
        ctx.ellipse(0, cy, rx, ry, 0, 0, TAU);
        const bg = ctx.createRadialGradient(0, cy - ry * 0.3, 0, 0, cy, rx * 1.2);
        bg.addColorStop(0, 'rgba(190,210,255,0.16)');
        bg.addColorStop(1, 'rgba(110,120,255,0.04)');
        ctx.fillStyle = bg;
        ctx.shadowColor = 'rgba(150,180,255,0.6)';
        ctx.shadowBlur = r * 0.3;
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(210,230,255,0.4)'; ctx.stroke();

        // inner shell
        ctx.beginPath();
        ctx.ellipse(0, cy, rx * 0.86, ry * 0.9, 0, 0, TAU);
        ctx.lineWidth = 0.6; ctx.strokeStyle = 'rgba(200,220,255,0.12)'; ctx.stroke();

        // pharynx
        ctx.beginPath();
        ctx.ellipse(0, cy + ry * 0.15, rx * 0.26, ry * 0.62, 0, 0, TAU);
        ctx.fillStyle = 'rgba(210,180,255,0.1)'; ctx.fill();
        ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(220,200,255,0.22)'; ctx.stroke();

        // particles drifting up through the gut
        for (const m of this.gut) {
          const k = (t * 0.12 + m.f) % 1;
          const y = cy + ry * 0.72 - k * ry * 1.15;
          const x = m.u * rx * 0.2 * Math.sin(Math.PI * k) + Math.sin(t + m.f * 9) * rx * 0.03;
          dot(ctx, x, y, m.s, `rgba(235,215,255,${0.55 * Math.sin(Math.PI * k)})`);
        }

        // canals radiating from the statocyst to each comb row
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const p = this.combPt(i, 0.12, t, g);
          ctx.moveTo(0, cy - ry);
          ctx.quadraticCurveTo(p.x * 0.4, cy - ry * 0.98, p.x, p.y);
        }
        ctx.lineWidth = 0.6; ctx.strokeStyle = 'rgba(200,225,255,0.18)'; ctx.stroke();

        // tentacle sheaths
        for (const side of [-1, 1]) {
          ctx.beginPath();
          ctx.ellipse(side * rx * 0.48, cy + ry * 0.05, rx * 0.08, ry * 0.32, side * 0.15, 0, TAU);
          ctx.strokeStyle = 'rgba(200,225,255,0.28)'; ctx.stroke();
        }

        // eight comb rows: iridescent cilia plates beating in travelling waves
        for (let i = 0; i < 8; i++) {
          const dA = this.combPt(i, 0.5, t, g).depth > 0 ? 1 : 0.3;
          ctx.beginPath();
          for (let s = 0.1; s <= 0.9; s += 0.04) { const p = this.combPt(i, s, t, g); s === 0.1 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y); }
          ctx.lineWidth = 1; ctx.strokeStyle = `rgba(200,220,255,${0.12 * dA})`; ctx.stroke();
          for (let j = 0; j < 22; j++) {
            const s = 0.12 + j * (0.76 / 21), p = this.combPt(i, s, t, g);
            const L = r * 0.07 * Math.sin(s * Math.PI);
            const beat = Math.max(0, Math.sin(s * 16 - t * 6 + i * 0.7));
            const a = (0.25 + 0.75 * beat * beat) * dA;
            const hue = (((s * 320 + i * 45 - t * 120) % 360) + 360) % 360;
            ctx.beginPath(); ctx.moveTo(p.x - L, p.y); ctx.lineTo(p.x + L, p.y);
            ctx.lineWidth = 2.2; ctx.strokeStyle = `hsla(${hue},100%,68%,${a})`; ctx.stroke();
            // light scattering off the beating cilia
            if (beat > 0.7 && dA === 1) halo(ctx, p.x, p.y, r * 0.09, `hsla(${hue},100%,70%,${0.35 * beat})`);
          }
        }

        // aboral statocyst with polar fields
        const sy = cy - ry;
        halo(ctx, 0, sy, r * 0.15, 'rgba(200,255,255,0.4)');
        dot(ctx, 0, sy + 2, 2.6, 'rgba(255,255,255,0.95)');
        for (const side of [-1, 1]) {
          ctx.beginPath(); ctx.ellipse(side * r * 0.08, sy + r * 0.04, r * 0.06, r * 0.02, side * 0.4, 0, TAU);
          ctx.strokeStyle = 'rgba(220,250,255,0.4)'; ctx.stroke();
        }

        // mouth
        ctx.beginPath();
        ctx.moveTo(-rx * 0.18, cy + ry * 0.97);
        ctx.quadraticCurveTo(0, cy + ry * 1.05, rx * 0.18, cy + ry * 0.97);
        ctx.strokeStyle = 'rgba(230,220,255,0.5)'; ctx.stroke();
      }

      anchors(t) {
        const r = this.r, g = this.geo(t), { rx, ry, cy } = g;
        let front = 0;
        for (let i = 1; i < 8; i++) if (this.combPt(i, 0.5, t, g).depth > this.combPt(front, 0.5, t, g).depth) front = i;
        return [
          { x: 0, y: cy - ry, label: 'STATOCYST' },
          { ...this.combPt(front, 0.35, t, g), label: 'CTENE-ROW' },
          { ...this.combPt((front + 2) % 8, 0.62, t, g), label: 'COMB-PLATE' },
          { x: 0, y: cy + ry * 0.2, label: 'PHARYNX' },
          { x: rx * 0.48, y: cy, label: 'TENTACLE-SHEATH' },
          { ...this.tentPt(this.tent[0], 0.55, t), label: 'TENTILLA' },
          { ...this.tentPt(this.tent[1], 0.85, t), label: 'TENTACLE' },
          { x: 0, y: cy + ry, label: 'MOUTH' },
          { x: -rx * 0.5, y: cy - ry * 0.4, label: 'MESOGLEA' },
        ];
      }
    }

    return CombJelly;
  });
})(typeof window !== 'undefined' ? window.Specimen : null);
