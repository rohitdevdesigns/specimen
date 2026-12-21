/*!
 * Sea Creatures 1.0.0: animated underwater creatures for any website.
 * https://github.com/rohitdevdesigns/the-super-website
 * MIT License, Copyright (c) 2026 Rohit Kumar
 *
 * Add this file once, then place creatures like images:
 *
 *   <script src="sea-creatures.js" async></script>
 *   <sea-creature name="medusa"></sea-creature>
 *
 * Attributes (all optional except name)
 *   name    medusa | squid | comb-jelly | anglerfish
 *   theme   dark (default) | light. Match it to the page behind the creature.
 *   color   any CSS colour; leave out for the natural colours
 *   speed   1 is normal, 0.5 is half speed, 0 is a still picture
 *   follow  on (default) | off. Whether it leans toward the pointer.
 *   background  sea: black water with drifting particles. Leave out for a transparent background.
 *   parts   on: scan three body parts at a time, in turn. Or list the ones to keep tagged,
 *           such as "gonad, tentacle". SeaCreatures.parts('medusa') lists them all.
 *           The part nearest the pointer locks on.
 *   position  on: show live x and y coordinates on the tags and beside the pointer
 *   label   text for screen readers; without it the creature is treated as decoration
 *
 * Scanner colours and font can be changed in CSS with --hud-color, --hud-accent and --hud-font.
 * Size it with CSS (width, height). The background is transparent. It has no dependencies, pauses
 * when off-screen, and shows a still picture to visitors who ask for reduced motion.
 */
(() => {
  if (typeof window === 'undefined' || window.SeaCreatures) return; // server rendering, or already loaded

  const TAU = Math.PI * 2;
  const rand = (a, b) => a + Math.random() * (b - a);
  const lerp = (a, b, k) => a + (b - a) * k;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const clamp01 = (x) => clamp(x, 0, 1);

  /* ---------------- drawing helpers ---------------- */

  // Soft round glow. The colour stays constant while alpha falls off, so it is clean on any page colour.
  function halo(ctx, x, y, r, color) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    const cut = color.lastIndexOf(','), a = parseFloat(color.slice(cut + 1));
    for (let i = 0; i <= 5; i++) g.addColorStop(i / 5, `${color.slice(0, cut)},${(a * (1 - i / 5) ** 2).toFixed(4)})`);
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  function dot(ctx, x, y, r, color) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fillStyle = color;
    ctx.fill();
  }

  // draws a tapered limb as short segments; returns sampled points
  function limb(ctx, fn, segs, width, color) {
    ctx.lineCap = 'butt'; // round caps overlap under additive blending and look beaded
    let prev = fn(0);
    const pts = [prev];
    for (let s = 1; s <= segs; s++) {
      const k = s / segs, p = fn(k);
      ctx.beginPath();
      ctx.moveTo(prev.x, prev.y);
      ctx.lineTo(p.x, p.y);
      ctx.lineWidth = width(k);
      ctx.strokeStyle = color(k);
      ctx.stroke();
      pts.push(p);
      prev = p;
    }
    ctx.lineCap = 'round';
    return pts;
  }

  function normalAt(pts, i) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1;
    return { x: -dy / l, y: dx / l };
  }

  /* ================================================================
   * SPECIES — each draws around its own origin in pixel units of r.
   * box = [x0, y0, x1, y1] extent in r units (used for framing + centering).
   * ================================================================ */

  class Medusa {
    constructor(r) {
      this.r = r; this.ph = rand(0, TAU);
      this.taxon = 'MEDUSOZOA';
      this.box = [-1.55, -1.75, 1.55, 2.65];
      this.tent = Array.from({ length: 24 }, (_, i) => ({ u: -0.97 + (1.94 * i) / 23, len: rand(2.3, 3.4), off: rand(0, TAU), w: rand(0.5, 1) }));
      this.arms = [-0.22, -0.075, 0.075, 0.22].map((u) => ({ u, len: rand(1.7, 2.3), off: rand(0, TAU) }));
      this.speck = Array.from({ length: 80 }, () => ({ u: rand(-1, 1), v: rand(0.05, 0.95), a: rand(0.08, 0.3) }));
      this.motes = Array.from({ length: 44 }, () => ({ u: rand(-1, 1), v: rand(0.1, 0.9), f: rand(0, TAU), s: rand(0.6, 1.5) }));
    }

    geo(t) {
      const p = Math.sin(t * 1.6 + this.ph), r = this.r;
      return { p, rx: r * (1 + 0.08 * p), ry: r * 0.78 * (1 - 0.08 * p), y0: -0.85 * r };
    }

    tentPt(tn, k, t, g) {
      const r = this.r;
      return {
        x: tn.u * g.rx * 0.96 + tn.u * k * r * 0.3 + Math.sin(t * 1.7 + tn.off + k * 3.2) * k * r * 0.3 + Math.sin(t * 0.5 + tn.off) * k * k * r * 0.25
          + Math.sin(k * 18 + t * 3 + tn.off) * k * k * r * 0.04, // fine coiling toward the tips
        y: g.y0 + r * 0.1 + k * tn.len * r * (1 - 0.06 * g.p),
      };
    }

    armPt(a, k, t, g) {
      const r = this.r;
      return { x: a.u * g.rx + Math.sin(t * 1.2 + a.off + k * 3.6) * k * r * 0.32, y: g.y0 + r * 0.08 + k * a.len * r };
    }

    bell(ctx, g, s) {
      const { rx, ry, y0 } = g, r = this.r, L = 16;
      ctx.beginPath();
      ctx.ellipse(0, y0, rx * s, ry * s, 0, Math.PI, 0);
      for (let i = 0; i < L; i++) {   // scalloped lappets along the margin
        const x1 = rx * s - (2 * rx * s * i) / L, x2 = rx * s - (2 * rx * s * (i + 1)) / L;
        ctx.quadraticCurveTo((x1 + x2) / 2, y0 + r * 0.12 * s, x2, y0);
      }
      ctx.closePath();
    }

    draw(ctx, t) {
      const r = this.r, g = this.geo(t), { rx, ry, y0 } = g;
      halo(ctx, 0, y0 - ry * 0.3, r * 2.6, 'rgba(110,130,255,0.16)');
      halo(ctx, 0, y0 - ry * 0.4, r * 1.1, 'rgba(190,205,255,0.08)');
      ctx.lineCap = 'round';

      // marginal tentacles beaded with nematocyst batteries
      for (const tn of this.tent) {
        const pts = [];
        ctx.beginPath();
        for (let s = 0; s <= 30; s++) {
          const p = this.tentPt(tn, s / 30, t, g);
          pts.push(p);
          s ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y);
        }
        ctx.strokeStyle = `rgba(170,195,255,${0.12 + 0.2 * tn.w})`;
        ctx.lineWidth = 0.6 + 0.5 * tn.w;
        ctx.stroke();
        for (let s = 2; s < 30; s += 3) dot(ctx, pts[s].x, pts[s].y, 0.9, `rgba(215,232,255,${0.5 * (1 - s / 30)})`);
        dot(ctx, pts[0].x, pts[0].y, 1.6, 'rgba(200,225,255,0.65)'); // tentacle bulb
      }

      // oral arms with frilled, lace-like edges
      for (const a of this.arms) {
        const pts = limb(ctx, (k) => this.armPt(a, k, t, g), 26,
          (k) => (1 - k) * r * 0.1 + 1,
          (k) => `rgba(${lerp(235, 150, k) | 0},${lerp(225, 140, k) | 0},255,${0.5 - k * 0.35})`);
        ctx.beginPath();
        for (let i = 1; i < pts.length; i++) {
          const k = i / (pts.length - 1), p = pts[i], n = normalAt(pts, i);
          const w = ((1 - k) * r * 0.1 + 1) * 0.5;
          const f = (1 - k) * r * 0.13 * (0.55 + 0.45 * Math.sin(k * 38 + t * 3.5 + a.off));
          ctx.moveTo(p.x + n.x * w, p.y + n.y * w); ctx.lineTo(p.x + n.x * (w + f), p.y + n.y * (w + f) + f * 0.3);
          ctx.moveTo(p.x - n.x * w, p.y - n.y * w); ctx.lineTo(p.x - n.x * (w + f), p.y - n.y * (w + f) + f * 0.3);
        }
        ctx.lineWidth = 0.8;
        ctx.strokeStyle = 'rgba(220,200,255,0.22)';
        ctx.stroke();
        // bright midrib
        ctx.beginPath();
        pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
        ctx.lineWidth = 0.6;
        ctx.strokeStyle = 'rgba(255,245,255,0.35)';
        ctx.stroke();
      }

      // velum: thin translucent shelf under the margin
      ctx.beginPath();
      ctx.ellipse(0, y0 + r * 0.06, rx * 0.9, r * 0.05, 0, 0, TAU);
      ctx.fillStyle = 'rgba(170,180,255,0.08)';
      ctx.fill();

      // manubrium
      ctx.beginPath();
      ctx.ellipse(0, y0 + r * 0.12, r * 0.09, r * 0.2, 0, 0, TAU);
      ctx.fillStyle = 'rgba(235,220,255,0.35)';
      ctx.fill();

      // exumbrella (outer bell)
      this.bell(ctx, g, 1);
      const gr = ctx.createRadialGradient(0, y0 - ry * 0.6, 0, 0, y0 - ry * 0.3, rx * 1.1);
      gr.addColorStop(0, 'rgba(240,244,255,0.68)');
      gr.addColorStop(0.35, 'rgba(185,200,255,0.4)');
      gr.addColorStop(0.75, 'rgba(120,110,255,0.2)');
      gr.addColorStop(1, 'rgba(90,70,255,0.1)');
      ctx.shadowColor = 'rgba(140,170,255,0.7)';
      ctx.shadowBlur = r * 0.35;
      ctx.fillStyle = gr;
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(220,235,255,0.45)';
      ctx.stroke();

      // subumbrella (inner layer, gives translucent depth)
      this.bell(ctx, g, 0.8);
      ctx.fillStyle = 'rgba(120,130,255,0.12)';
      ctx.fill();

      // ring canal
      ctx.beginPath();
      ctx.ellipse(0, y0 + r * 0.02, rx * 0.96, r * 0.07, 0, 0, TAU);
      ctx.strokeStyle = 'rgba(255,255,255,0.3)';
      ctx.stroke();

      // radial canals
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const u = -0.875 + i * 0.25;
        ctx.moveTo(0, y0 - ry * 0.88);
        ctx.quadraticCurveTo(u * rx * 0.72, y0 - ry * 0.78, u * rx * 0.96, y0);
      }
      ctx.lineWidth = 0.9;
      ctx.strokeStyle = 'rgba(255,255,255,0.26)';
      ctx.stroke();

      // four horseshoe gonads, seen side-on through the bell as soft glowing arches
      for (const u of [-0.42, -0.14, 0.14, 0.42]) {
        const cx = u * rx, cy = y0 - ry * (0.38 - Math.abs(u) * 0.2);
        const back = Math.abs(u) < 0.3 ? 0.6 : 1; // inner pair sits behind, dimmer
        halo(ctx, cx, cy, rx * 0.16, `rgba(255,140,230,${0.18 * back})`);
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx * 0.11, ry * 0.09, u * 0.5, Math.PI * 1.05, Math.PI * 1.95);
        ctx.lineWidth = 4; ctx.strokeStyle = `rgba(255,140,230,${0.22 * back})`; ctx.stroke();
        ctx.lineWidth = 1; ctx.strokeStyle = `rgba(255,220,250,${0.45 * back})`; ctx.stroke();
      }
      // apex glow
      halo(ctx, 0, y0 - ry * 0.62, r * 0.55, 'rgba(225,235,255,0.22)');

      // mesoglea speckle
      for (const s of this.speck) {
        dot(ctx, s.u * rx * 0.92 * Math.sqrt(1 - s.v * s.v), y0 - s.v * ry * 0.92, 0.7, `rgba(230,240,255,${s.a})`);
      }

      // hairline striations across the exumbrella
      ctx.beginPath();
      for (let i = 0; i < 30; i++) {
        const u = -0.96 + (1.92 * i) / 29;
        ctx.moveTo(0, y0 - ry * 0.97);
        ctx.quadraticCurveTo(u * rx * 0.85, y0 - ry * 0.9, u * rx * 0.99, y0 - r * 0.01);
      }
      ctx.lineWidth = 0.5;
      ctx.strokeStyle = 'rgba(220,230,255,0.1)';
      ctx.stroke();

      // iridescent rim: hue travels around the bell edge
      ctx.lineWidth = 1.4;
      for (let i = 0; i < 48; i++) {
        const a0 = Math.PI + (i / 48) * Math.PI, a1 = Math.PI + ((i + 1) / 48) * Math.PI;
        const hue = (((200 + 90 * Math.sin(a0 * 4 + t * 1.2)) % 360) + 360) % 360;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a0) * rx, y0 + Math.sin(a0) * ry);
        ctx.lineTo(Math.cos(a1) * rx, y0 + Math.sin(a1) * ry);
        ctx.strokeStyle = `hsla(${hue},90%,75%,0.4)`;
        ctx.stroke();
      }

      // drifting light motes inside the bell
      for (const m of this.motes) {
        const a = 0.15 + 0.6 * Math.max(0, Math.sin(t * 1.8 + m.f));
        dot(ctx, m.u * rx * 0.7 * Math.sqrt(1 - m.v * m.v), y0 - m.v * ry * 0.85 + Math.sin(t * 0.7 + m.f) * r * 0.03, m.s, `rgba(200,240,255,${a})`);
      }

      // rhopalia (sense organs) between lappets
      for (let i = 1; i < 8; i++) {
        const x = rx - (2 * rx * i * 2) / 16;
        const a = 0.5 + 0.5 * Math.max(0, Math.sin(t * 2.5 + i));
        dot(ctx, x, y0 + r * 0.01, 1.8, `rgba(170,255,255,${a})`);
      }
    }

    anchors(t) {
      const r = this.r, g = this.geo(t), { rx, ry, y0 } = g;
      return [
        { x: 0, y: y0 - ry * 0.82, label: 'MESOGLEA' },
        { x: -0.14 * rx, y: y0 - ry * 0.415, label: 'GONAD' },
        { x: rx * 0.25, y: y0, label: 'RHOPALIUM' },
        { x: rx * 0.96, y: y0 + r * 0.02, label: 'RING-CANAL' },
        { x: -0.45 * rx, y: y0 - ry * 0.62, label: 'RADIAL-CANAL' },
        { x: 0, y: y0 + r * 0.22, label: 'MANUBRIUM' },
        { ...this.armPt(this.arms[0], 0.6, t, g), label: 'ORAL-ARM' },
        { ...this.tentPt(this.tent[4], 0.5, t, g), label: 'NEMATOCYST' },
        { ...this.tentPt(this.tent[19], 0.9, t, g), label: 'TENTACLE' },
        { x: -rx * 0.88, y: y0 + r * 0.05, label: 'LAPPET' },
      ];
    }
  }

  class Squid {
    constructor(r) {
      this.r = r; this.ph = rand(0, TAU);
      this.taxon = 'TEUTHIDA';
      this.box = [-1.15, -1.9, 1.15, 2.75];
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

  class CombJelly {
    constructor(r) {
      this.r = r; this.ph = rand(0, TAU);
      this.taxon = 'CTENOPHORA';
      this.box = [-1.75, -1.55, 1.75, 2.95];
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

  class Anglerfish {
    constructor(r) {
      this.r = r; this.ph = rand(0, TAU);
      this.taxon = 'LOPHIIFORMES';
      this.box = [-1.65, -1.95, 1.85, 0.95];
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

  const species = { medusa: Medusa, squid: Squid, 'comb-jelly': CombJelly, anglerfish: Anglerfish };

  /* ================================================================
   * <sea-creature>
   * ================================================================ */

  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const STILL_AT = 6; // moment used for still pictures
  const slug = (label) => label.toLowerCase().replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '');
  const partsOf = (name) => new species[name](1).anchors(0).map((a) => slug(a.label));
  let nextTag = 12080;
  function brackets(ctx, x, y, w, h, n) {
    ctx.beginPath();
    ctx.moveTo(x, y + n); ctx.lineTo(x, y); ctx.lineTo(x + n, y);
    ctx.moveTo(x + w - n, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + n);
    ctx.moveTo(x + w, y + h - n); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w - n, y + h);
    ctx.moveTo(x + n, y + h); ctx.lineTo(x, y + h); ctx.lineTo(x, y + h - n);
    ctx.stroke();
  }
  const three = (n) => String(Math.max(0, Math.round(n))).padStart(3, '0');

  // Fades the outer edge so the glow never ends in a visible rectangle
  const EDGE = (dir) => `linear-gradient(${dir}, transparent, #000 14%, #000 86%, transparent)`;
  const CSS_TEXT = `
    :host { display: block; position: relative; isolation: isolate; width: 320px; max-width: 100%; aspect-ratio: 4 / 5; }
    :host([hidden]) { display: none; }
    canvas {
      display: block; width: 100%; height: 100%; pointer-events: none;
      -webkit-mask: ${EDGE('to right')}, ${EDGE('to bottom')}; -webkit-mask-composite: source-in;
      mask: ${EDGE('to right')}, ${EDGE('to bottom')}; mask-composite: intersect;
    }
    canvas.labels, canvas.sea { position: absolute; inset: 0; -webkit-mask: none; mask: none; }
    canvas.sea { z-index: -1; }
    canvas.ink { filter: invert(1) hue-rotate(180deg) saturate(1.4); }`;

  class SeaCreature extends HTMLElement {
    static get observedAttributes() { return ['name', 'theme', 'color', 'speed', 'follow', 'parts', 'position', 'background', 'label']; }

    constructor() {
      super();
      const root = this.attachShadow({ mode: 'open' });
      const style = document.createElement('style');
      style.textContent = CSS_TEXT;
      this._canvas = document.createElement('canvas');
      root.append(style, this._canvas);
      this._ctx = this._canvas.getContext('2d');
      this._t = rand(0, 20);
      this._clock = 0;       // seconds, for label timing
      this._tags = [];
      this._lean = { x: 0, y: 0, a: 0 };
      this._pointer = null;
      this._visible = false;
      this._raf = 0;
      this._tick = this._tick.bind(this);
      this._onLeave = (e) => { if (!e.relatedTarget) this._pointer = null; };
      this._onPointer = (e) => { this._pointer = e.pointerType === 'touch' ? null : { x: e.clientX, y: e.clientY }; };
      this._wake = () => this._schedule();
    }

    connectedCallback() {
      this._read();
      this._resize = new ResizeObserver(() => this._fit());
      this._resize.observe(this);
      this._seen = new IntersectionObserver((e) => { this._visible = e[e.length - 1].isIntersecting; this._schedule(); });
      this._seen.observe(this);
      addEventListener('pointermove', this._onPointer, { passive: true });
      document.addEventListener('mouseout', this._onLeave);
      document.addEventListener('visibilitychange', this._wake);
      calm.addEventListener('change', this._wake);
    }

    disconnectedCallback() {
      cancelAnimationFrame(this._raf);
      this._raf = 0;
      this._visible = false;
      this._resize.disconnect();
      this._seen.disconnect();
      removeEventListener('pointermove', this._onPointer);
      document.removeEventListener('mouseout', this._onLeave);
      document.removeEventListener('visibilitychange', this._wake);
      calm.removeEventListener('change', this._wake);
    }

    attributeChangedCallback() {
      if (!this.isConnected || !this._resize) return;
      this._read();
      this._fit();
      this._schedule();
    }

    _read() {
      const name = this.getAttribute('name') || 'medusa';
      const Species = species[name];
      if (!Species) console.warn(`<sea-creature>: no creature called "${name}". Try ${Object.keys(species).join(', ')}.`);
      if (!Species) this._creature = null;
      else if (!(this._creature instanceof Species)) this._creature = new Species(100);

      const speed = parseFloat(this.getAttribute('speed'));
      this._speed = Number.isFinite(speed) ? Math.max(0, speed) : 1;
      this._follow = this.getAttribute('follow') !== 'off';
      const color = this.getAttribute('color');
      this._color = color && CSS.supports('color', color) ? color : null;
      this._light = this.getAttribute('theme') === 'light';
      // on light pages the glow is turned into ink; a chosen colour is used as it is
      const want = (this.getAttribute('parts') || 'off').trim().toLowerCase();
      this._position = this.hasAttribute('position') && this.getAttribute('position') !== 'off';
      const key = `${name}|${want}`;
      if (key !== this._partsKey) {
        this._partsKey = key;
        this._tags = [];
        this._pinned = null;
        this._parts = !!Species && want !== 'off';
        if (this._parts && want !== 'on') {
          const all = partsOf(name);
          this._pinned = want.split(',').map((w) => slug(w)).filter(Boolean).map((w) => {
            if (!all.includes(w)) console.warn(`<sea-creature>: ${name} has no part called "${w}". Try ${all.join(', ')}.`);
            return all.indexOf(w);
          }).filter((i, at, list) => i >= 0 && list.indexOf(i) === at);
        }
      }
      const sea = this.getAttribute('background') === 'sea';
      if (sea && !this._sea) {
        this._sea = document.createElement('canvas');
        this._sea.className = 'sea';
        this._sea.setAttribute('aria-hidden', 'true');
        this.shadowRoot.insertBefore(this._sea, this._canvas);
      } else if (!sea && this._sea) {
        this._sea.remove();
        this._sea = null;
      }
      if (sea) this._light = false; // the sea is dark whatever the page is
      this._canvas.classList.toggle('ink', this._light && !this._color);
      if ((this._parts || this._position) && !this._labels) {
        this._labels = document.createElement('canvas');
        this._labels.className = 'labels';
        this._labels.setAttribute('aria-hidden', 'true');
        this.shadowRoot.append(this._labels);
      } else if (!this._parts && !this._position && this._labels) {
        this._labels.remove();
        this._labels = null;
      }

      const label = this.getAttribute('label');
      if (label) { this._canvas.setAttribute('role', 'img'); this._canvas.setAttribute('aria-label', label); this._canvas.removeAttribute('aria-hidden'); }
      else { this._canvas.removeAttribute('role'); this._canvas.removeAttribute('aria-label'); this._canvas.setAttribute('aria-hidden', 'true'); }
    }

    _fit() {
      const w = this.clientWidth, h = this.clientHeight, c = this._creature;
      if (!w || !h) return;
      const dpr = Math.min(2, devicePixelRatio || 1);
      this._w = w; this._h = h; this._dpr = dpr;
      this._canvas.width = Math.round(w * dpr);
      this._canvas.height = Math.round(h * dpr);
      for (const extra of [this._labels, this._sea]) if (extra) { extra.width = this._canvas.width; extra.height = this._canvas.height; }
      if (this._sea) this._snow = Array.from({ length: Math.round((w * h) / 14000) }, () => ({ x: rand(0, w), y: rand(0, h), r: rand(0.3, 1.3), v: rand(2, 9), a: rand(0.1, 0.5) }));
      const bw = c && c.box[2] - c.box[0], bh = c && c.box[3] - c.box[1];
      // with the scanner on, leave room for the frame and tags
      if (c) c.r = this._labels ? Math.min((w - 40) / bw, (h - 70) / bh) * 0.86 : Math.min(w / bw, h / bh) * 0.86;
      this._draw();
    }

    get _still() { return calm.matches || this._speed === 0; }

    _schedule() {
      cancelAnimationFrame(this._raf);
      this._raf = 0;
      if (!this._visible || document.hidden) return;
      if (this._still) { this._draw(); return; }
      this._last = performance.now();
      this._raf = requestAnimationFrame(this._tick);
    }

    _tick(now) {
      this._raf = requestAnimationFrame(this._tick);
      const dt = Math.min(0.066, (now - this._last) / 1000);
      this._last = now;
      this._t += dt * this._speed;
      this._clock += dt;
      this._dt = dt;

      // lean toward the pointer, within reason
      let x = 0, y = 0, a = 0;
      if (this._follow && this._pointer) {
        const b = this.getBoundingClientRect();
        x = clamp((this._pointer.x - b.left - b.width / 2) / innerWidth, -0.5, 0.5);
        y = clamp((this._pointer.y - b.top - b.height / 2) / innerHeight, -0.5, 0.5);
        a = x * 0.4;
      }
      const k = Math.min(1, dt * 2.2), l = this._lean;
      l.x = lerp(l.x, x, k); l.y = lerp(l.y, y, k); l.a = lerp(l.a, a, k);
      this._draw();
    }

    _draw() {
      const ctx = this._ctx, c = this._creature, w = this._w, h = this._h;
      if (!w) return;
      ctx.setTransform(this._dpr, 0, 0, this._dpr, 0, 0);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, w, h);
      if (this._sea) this._drawSea();
      if (!c) { if (this._labels) this._labels.width += 0; return; }
      const t = this._still ? STILL_AT : this._t, r = c.r, l = this._still ? { x: 0, y: 0, a: 0 } : this._lean;
      const drift = this._still ? 0 : 1;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const px = w / 2 + drift * Math.sin(t * 0.31) * r * 0.06 + l.x * r * 0.3;
      const py = h / 2 + drift * Math.sin(t * 0.47) * r * 0.08 + l.y * r * 0.25;
      const turn = drift * Math.sin(t * 0.23) * 0.05 + l.a;
      ctx.translate(px, py);
      ctx.rotate(turn);
      ctx.translate(-((c.box[0] + c.box[2]) / 2) * r, -((c.box[1] + c.box[3]) / 2) * r);
      c.draw(ctx, t);
      ctx.restore();
      if (this._color) {
        // lay the colour over what was drawn; transparency is untouched
        ctx.globalCompositeOperation = 'source-atop';
        ctx.globalAlpha = this._light ? 0.9 : 0.62;
        ctx.fillStyle = this._color;
        ctx.fillRect(0, 0, w, h);
      }
      if (this._labels) this._drawLabels(t, px, py, turn);
    }

    // Deep-sea background: black water and drifting marine snow
    _drawSea() {
      const g = this._sea.getContext('2d'), w = this._w, h = this._h, dt = this._still ? 0 : this._dt || 0;
      g.setTransform(this._dpr, 0, 0, this._dpr, 0, 0);
      g.fillStyle = '#000';
      g.fillRect(0, 0, w, h);
      for (const s of this._snow) {
        s.y -= s.v * dt; s.x += Math.sin(this._clock * 0.3 + s.r * 10) * 2 * dt;
        if (s.y < 0) { s.y = h; s.x = rand(0, w); }
        g.beginPath(); g.arc(s.x, s.y, s.r, 0, TAU);
        g.fillStyle = `rgba(180,200,255,${s.a})`;
        g.fill();
      }
    }

    // The scanner: a frame, tags that lock onto body parts, and a pointer crosshair
    _drawLabels(t, px, py, turn) {
      const g = this._labels.getContext('2d'), c = this._creature, w = this._w, h = this._h, r = c.r;
      const still = this._still, now = this._clock, css = getComputedStyle(this);
      const prop = (name) => css.getPropertyValue(name).trim();
      const ink = prop('--hud-color') || (this._light ? '#141a24' : '#ebf2ff');
      const accent = prop('--hud-accent') || (this._light ? '#0b7a8c' : '#6ff3ff');
      const face = prop('--hud-font') || (document.fonts && document.fonts.check('18px VT323') ? 'VT323' : '');
      const font = (px1, px2) => (face ? `${px1}px ${face}, ui-monospace, monospace` : `${px2}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`);
      g.setTransform(this._dpr, 0, 0, this._dpr, 0, 0);
      g.globalAlpha = 1;
      g.clearRect(0, 0, w, h);
      g.lineWidth = 1;
      g.textBaseline = 'alphabetic';

      const bx = ((c.box[0] + c.box[2]) / 2) * r, by = ((c.box[1] + c.box[3]) / 2) * r, cos = Math.cos(turn), sin = Math.sin(turn);
      const spots = c.anchors(t).map((a) => {
        const x = a.x - bx, y = a.y - by;
        return { x: px + x * cos - y * sin, y: py + x * sin + y * cos, label: a.label };
      });

      // tracking frame
      const fw = (c.box[2] - c.box[0]) * r + 32, fh = (c.box[3] - c.box[1]) * r + 32, fx = px - fw / 2, fy = py - fh / 2;
      g.strokeStyle = accent;
      g.globalAlpha = 0.35;
      brackets(g, fx, fy, fw, fh, 14);
      g.globalAlpha = 0.55;
      g.fillStyle = ink;
      g.font = font(14, 10);
      g.textAlign = 'right';
      g.fillText(`${c.taxon} · LIVE`, w - 14, h - 14);
      g.textAlign = 'left';
      g.globalAlpha = 1;

      // pointer, in this element's coordinates
      let lp = null;
      if (this._pointer && !still) {
        const b = this.getBoundingClientRect(), x = this._pointer.x - b.left, y = this._pointer.y - b.top;
        if (x >= 0 && y >= 0 && x <= b.width && y <= b.height) lp = { x, y };
      }

      if (this._parts) {
        // the part nearest the pointer locks on
        let near = -1;
        if (lp) {
          let best = 52;
          spots.forEach((s, i) => { const d = Math.hypot(s.x - lp.x, s.y - lp.y); if (d < best) { best = d; near = i; } });
        }
        if (this._pinned) {
          if (!this._tags.length) this._pinned.forEach((i) => this._tags.push(this._tag(i, now, spots, px, true)));
          for (const q of this._tags) q.locked = q.i === near;
          if (near >= 0 && !this._tags.some((q) => q.i === near)) this._tags.push(this._tag(near, now, spots, px, false, true));
          this._tags = this._tags.filter((q) => q.pinned || q.locked);
        } else {
          for (const q of this._tags) q.locked = q.i === near;
          if (near >= 0 && !this._tags.some((q) => q.i === near)) {
            const np = spots[near];
            this._tags = this._tags.filter((q) => { const s = spots[q.i]; return Math.abs(s.y - np.y) > 44 || Math.abs(s.x - np.x) > 220; });
            if (this._tags.length >= 4) this._tags.shift();
            this._tags.push(this._tag(near, now, spots, px, false, true));
          }
          this._tags = this._tags.filter((q) => q.locked || now - q.born < q.life);
          const cap = w < 300 ? 2 : 3;
          const due = still ? this._tags.length < cap : this._tags.filter((q) => !q.locked).length < cap && (!this._tags.length || Math.random() < 0.05);
          if (due) {
            const free = spots.map((s, i) => i).filter((i) => !this._tags.some((q) => q.i === i) &&
              this._tags.every((q) => Math.abs(spots[q.i].y - spots[i].y) > 44 || Math.abs(spots[q.i].x - spots[i].x) > 220));
            if (free.length) this._tags.push(this._tag(still ? free[0] : free[(Math.random() * free.length) | 0], now - (still ? 1 : 0), spots, px));
          }
        }
        for (const q of this._tags) this._drawTag(g, q, spots[q.i], now, w, ink, accent, font, still);
      }

      // crosshair inside the frame
      if (lp && lp.x > fx && lp.x < fx + fw && lp.y > fy && lp.y < fy + fh) {
        g.strokeStyle = accent;
        g.globalAlpha = 0.55;
        g.beginPath();
        g.moveTo(lp.x - 14, lp.y); g.lineTo(lp.x - 5, lp.y);
        g.moveTo(lp.x + 5, lp.y); g.lineTo(lp.x + 14, lp.y);
        g.moveTo(lp.x, lp.y - 14); g.lineTo(lp.x, lp.y - 5);
        g.moveTo(lp.x, lp.y + 5); g.lineTo(lp.x, lp.y + 14);
        g.stroke();
        if (this._position) {
          g.globalAlpha = 0.7;
          g.fillStyle = accent;
          g.font = font(13, 10);
          g.fillText(`${three(lp.x)}:${three(lp.y)}`, lp.x + 10, lp.y + 22);
        }
        g.globalAlpha = 1;
      }
    }

    _tag(i, now, spots, cx, pinned = false, locked = false) {
      return {
        i, pinned, locked, born: now, life: rand(2.2, 3.8), size: rand(22, 46), grow: 1,
        id: (nextTag += (rand(2, 40) | 0)), filled: Math.random() < 0.35, side: spots[i].x >= cx ? 1 : -1, px: null, py: null,
      };
    }

    _drawTag(g, q, a, now, w, ink, accent, font, still) {
      q.px = q.px == null || still ? a.x : lerp(q.px, a.x, 0.25);
      q.py = q.py == null || still ? a.y : lerp(q.py, a.y, 0.25);
      q.grow = still ? 1 : lerp(q.grow, q.locked ? 1.4 : 1, 0.15);
      if (q.locked || q.pinned) q.born = Math.max(q.born, now - q.life + 0.6);
      const age = still ? 1 : now - q.born;
      if (age < 0.18 && !q.locked && Math.random() < 0.5) return; // boot flicker
      const fade = clamp01((q.life - age) / 0.3);
      const zoom = 1 + Math.max(0, 1 - age / 0.25) * 1.2;
      const s = q.size * zoom * q.grow, x = q.px, y = q.py;
      const col = q.locked ? accent : ink;
      g.save();
      g.globalAlpha = fade;
      g.strokeStyle = col;
      g.lineWidth = q.locked ? 1.4 : 1;
      brackets(g, x - s / 2, y - s / 2, s, s, Math.max(5, s * 0.22));
      g.strokeRect(x - 4, y - 4, 8, 8);
      if (q.locked) { g.beginPath(); g.arc(x, y, s * 0.28, now * 3, now * 3 + Math.PI * 1.4); g.stroke(); }
      else if (Math.sin(now * 9 + q.id) > 0) g.strokeRect(x + s * 0.18, y - s * 0.32, 6, 6);

      const label = `${q.locked ? '◉ ' : ''}${a.label}-${q.id}`;
      g.font = font(q.locked ? 20 : 18, q.locked ? 13 : 12);
      const tw = g.measureText(label).width;
      let lx = x + q.side * (s / 2 + 10);
      const ly = y - s / 2 - 4;
      if (q.side < 0) lx -= tw;
      lx = clamp(lx, 6, w - 6 - tw);
      const shown = label.slice(0, Math.ceil(label.length * clamp01(age / 0.4)));
      if (q.filled || q.locked) {
        g.globalAlpha = fade * (q.locked ? 0.16 : 0.22);
        g.fillStyle = col;
        g.fillRect(lx - 3, ly - 15, tw + 6, this._position ? 34 : 20);
        g.globalAlpha = fade;
      }
      g.fillStyle = col;
      g.fillText(shown, lx, ly);
      if (this._position) {
        g.font = font(14, 10);
        g.globalAlpha = fade * 0.75;
        g.fillText(`${q.locked ? 'LOCKED  ' : ''}X0 ${three(x)}  Y0 ${three(y)}`, lx, ly + 13);
      }
      g.globalAlpha = fade * (q.locked ? 0.5 : 0.35);
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(x + (q.side * s) / 2, y - s / 2);
      g.lineTo(q.side > 0 ? lx - 3 : lx + tw + 3, ly + 2);
      g.stroke();
      g.restore();
    }
  }

  // Script alternative to the tag: SeaCreatures.add('#hero', { name: 'squid', color: '#6ff3ff' })
  function add(target, options = {}) {
    const parent = typeof target === 'string' ? document.querySelector(target) : target;
    if (!parent) throw new Error(`SeaCreatures.add: nothing matches ${target}`);
    const el = document.createElement('sea-creature');
    for (const [key, value] of Object.entries(options)) el.setAttribute(key, value);
    parent.append(el);
    return el;
  }

  window.SeaCreatures = { version: '1.0.0', names: Object.keys(species), parts: partsOf, species, add, draw: { halo, dot } };
  customElements.define('sea-creature', SeaCreature);
})();
