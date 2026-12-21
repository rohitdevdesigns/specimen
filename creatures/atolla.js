/*! Specimen creature: atolla. Part of Specimen (https://github.com/rohitdevdesigns/specimen), MIT License, Copyright (c) 2026 Rohit Kumar. Loaded by specimen-scan.js. */
(function (S) {
  if (!S) return;
  S.define('atolla', ({ TAU, rand, lerp, clamp, clamp01, halo, dot, limb, normalAt, frac, hash, skin }) => {
    // Atolla: deep-red crown jelly with one giant tentacle and a spinning blue alarm ring
    class AtollaJelly {
      constructor(r) {
        this.r = r; this.ph = rand(0, TAU);
        this.taxon = 'ATOLLA';
        this.box = [-1.8, -0.75, 1.8, 3.2];
        this.tent = Array.from({ length: 22 }, (_, i) => ({ u: -0.95 + (1.9 * i) / 21, len: rand(0.55, 0.85), off: rand(0, TAU) }));
        this.giant = { u: 0.42, off: rand(0, TAU) };
      }

      geo(t) {
        const p = Math.sin(t * 1.2 + this.ph), r = this.r;
        return { p, rx: r * 1.25 * (1 + 0.05 * p), ry: r * 0.6 * (1 - 0.07 * p), y0: 0 };
      }

      tentPt(tn, k, t, g) {
        const r = this.r, x0 = tn.u * g.rx * 0.95;
        // short tentacles curl outward and up, like a crown of hooks
        return { x: x0 + tn.u * k * r * 0.45 + Math.sin(t * 1.6 + tn.off + k * 3) * k * r * 0.1, y: g.y0 + r * 0.06 + Math.sin(k * 2.4) * tn.len * r * 0.6 };
      }

      giantPt(k, t, g) {
        const r = this.r;
        return { x: this.giant.u * g.rx + Math.sin(t * 0.8 + this.giant.off + k * 4) * k * r * 0.4, y: g.y0 + r * 0.08 + k * 3 * r };
      }

      // a ring of blue light runs around the rim for two seconds out of every seven
      alarm(t) { const c = (t + this.ph * 2) % 7; return c < 2 ? Math.sin((c / 2) * Math.PI) : 0; }

      draw(ctx, t) {
        const r = this.r, g = this.geo(t), { rx, ry, y0 } = g;
        halo(ctx, 0, -0.2 * r, 2.2 * r, 'rgba(255,60,90,0.1)');
        ctx.lineCap = 'round';

        // the single giant tentacle
        ctx.beginPath();
        for (let i = 0; i <= 40; i++) { const p = this.giantPt(i / 40, t, g); i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); }
        ctx.lineWidth = 1.4; ctx.strokeStyle = 'rgba(255,150,170,0.5)'; ctx.stroke();

        // crown of short tentacles
        ctx.beginPath();
        for (const tn of this.tent) for (let i = 0; i <= 12; i++) { const p = this.tentPt(tn, i / 12, t, g); i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); }
        ctx.lineWidth = 0.9; ctx.strokeStyle = 'rgba(255,130,150,0.4)'; ctx.stroke();

        // bell: outer lappets, coronal groove, central dome
        ctx.beginPath();
        ctx.ellipse(0, y0, rx, ry, 0, Math.PI, 0);
        const L = 20;
        for (let i = 0; i < L; i++) {
          const x1 = rx - (2 * rx * i) / L, x2 = rx - (2 * rx * (i + 1)) / L;
          ctx.quadraticCurveTo((x1 + x2) / 2, y0 + r * 0.14, x2, y0);
        }
        ctx.closePath();
        const gr = ctx.createRadialGradient(0, y0 - ry * 0.5, 0, 0, y0 - ry * 0.3, rx);
        gr.addColorStop(0, 'rgba(255,90,110,0.42)'); gr.addColorStop(0.6, 'rgba(200,30,70,0.25)'); gr.addColorStop(1, 'rgba(140,10,60,0.12)');
        ctx.shadowColor = 'rgba(255,60,100,0.6)'; ctx.shadowBlur = r * 0.25;
        ctx.fillStyle = gr; ctx.fill(); ctx.shadowBlur = 0;
        ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(255,150,170,0.5)'; ctx.stroke();
        skin(ctx, [-rx, y0 - ry, rx, y0 + 0.14 * r], t, { seed: 11, hue: 350, span: 60, dot: '255,180,190', speck: 70, motes: 14, angle: 1.57 });
        ctx.beginPath(); ctx.ellipse(0, y0 - ry * 0.32, rx * 0.72, ry * 0.18, 0, Math.PI, 0);
        ctx.lineWidth = 1.4; ctx.strokeStyle = 'rgba(255,170,185,0.45)'; ctx.stroke();
        ctx.beginPath(); ctx.ellipse(0, y0 - ry * 0.45, rx * 0.45, ry * 0.55, 0, Math.PI, 0);
        ctx.fillStyle = 'rgba(255,80,110,0.18)'; ctx.fill();
        ctx.lineWidth = 0.8; ctx.strokeStyle = 'rgba(255,170,190,0.35)'; ctx.stroke();
        // radial ridges on the crown
        ctx.beginPath();
        for (let i = 1; i < 12; i++) {
          const u = -1 + (2 * i) / 12;
          ctx.moveTo(u * rx * 0.48, y0 - ry * 0.46 * Math.sqrt(1 - u * u * 0.25)); ctx.lineTo(u * rx * 0.95, y0);
        }
        ctx.lineWidth = 0.6; ctx.strokeStyle = 'rgba(255,160,180,0.22)'; ctx.stroke();
        for (let i = 0; i < 8; i++) { // eight gonads glowing through the crown
          const a = (i / 8) * TAU + 0.2, x = Math.cos(a) * rx * 0.62, y = y0 - ry * 0.12 + Math.sin(a) * r * 0.07;
          ctx.beginPath(); ctx.ellipse(x, y, r * 0.11, r * 0.05, a, 0, TAU);
          ctx.fillStyle = `rgba(255,150,90,${Math.sin(a) > 0 ? 0.35 : 0.18})`; ctx.fill();
        }

        // the alarm display
        const al = this.alarm(t);
        if (al > 0.01) {
          for (let i = 0; i < 24; i++) {
            const a = (i / 24) * TAU, wave = Math.max(0, Math.cos(a - t * 9)) ** 6;
            const x = Math.cos(a) * rx * 0.9, y = y0 - ry * 0.1 + Math.sin(a) * r * 0.1;
            halo(ctx, x, y, r * 0.18 * wave * al, `rgba(60,150,255,${0.6 * al * wave})`);
            dot(ctx, x, y, 1.8, `rgba(170,220,255,${al * (0.3 + 0.7 * wave)})`);
          }
        }
      }

      anchors(t) {
        const r = this.r, g = this.geo(t), { rx, ry, y0 } = g;
        return [
          { x: 0, y: y0 - ry * 0.75, label: 'CENTRAL-DISC' },
          { x: -rx * 0.6, y: y0 - ry * 0.3, label: 'CORONAL-GROOVE' },
          { x: rx * 0.85, y: y0 + r * 0.05, label: 'LAPPET' },
          { ...this.tentPt(this.tent[4], 0.8, t, g), label: 'TENTACLE' },
          { ...this.giantPt(0.75, t, g), label: 'HYPERTROPHIED-TENTACLE' },
          { x: -rx * 0.9, y: y0 - ry * 0.1, label: 'PHOTOPHORE' },
        ];
      }
    }

    return AtollaJelly;
  });
})(typeof window !== 'undefined' ? window.Specimen : null);
