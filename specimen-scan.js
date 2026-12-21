/*!
 * Specimen 1.3.0: animated creatures for any website.
 * https://github.com/rohitdevdesigns/specimen
 * MIT License, Copyright (c) 2026 Rohit Kumar
 *
 * Add this file once, then place creatures like images:
 *
 *   <script src="specimen-scan.js" async></script>
 *   <specimen-scan name="medusa"></specimen-scan>
 *
 * Attributes (all optional except name)
 *   name    one of 25 creatures, such as medusa, squid or anglerfish. Specimen.names lists them all.
 *   theme   dark (default) | light. Match it to the page behind the creature.
 *   color   any CSS colour; leave out for the natural colours
 *   speed   1 is normal, 0.5 is half speed, 0 is a still picture
 *   follow  on (default) | off. Whether it leans toward the pointer.
 *   background  sea: black water with drifting particles. Leave out for a transparent background.
 *   parts   on: scan three body parts at a time, in turn. Or list the ones to keep tagged,
 *           such as "gonad, tentacle". Specimen.parts('medusa') lists them all.
 *           The part nearest the pointer locks on.
 *   position  on: show live x and y coordinates on the tags and beside the pointer
 *   label   text for screen readers; without it the creature is treated as decoration
 *
 * Scanner colours and font can be changed in CSS with --hud-color, --hud-accent and --hud-font.
 * Size it with CSS (width, height). The background is transparent. It has no dependencies, pauses
 * when off-screen, and shows a still picture to visitors who ask for reduced motion.
 */
(() => {
  if (typeof window === 'undefined' || window.Specimen) return; // server rendering, or already loaded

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


  // Shared surface detail for a body whose outline is the current path:
  // an iridescent edge that slowly shifts colour, fine texture lines and speckle
  // clipped inside the body, and motes of light drifting up through it.
  // b = [x0, y0, x1, y1] bounds of the shape.
  const frac = (x) => x - Math.floor(x);
  const hash = (i, s) => frac(Math.sin(i * 127.1 + s * 311.7) * 43758.5453);
  function skin(ctx, b, t, o = {}) {
    const [x0, y0, x1, y1] = b, w = x1 - x0, h = y1 - y0, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, seed = o.seed || 1;
    const hue = o.hue ?? 200, span = o.span ?? 120, col = o.dot || '230,240,255';
    ctx.save();
    ctx.shadowBlur = 0;
    if (o.rim !== 0) {
      const g = ctx.createConicGradient ? ctx.createConicGradient(t * 0.5 + seed, cx, cy) : ctx.createLinearGradient(x0, y0, x1, y1);
      for (let i = 0; i <= 6; i++) g.addColorStop(i / 6, `hsla(${hue + span * Math.sin((i / 6) * TAU)},100%,75%,${(o.rim ?? 0.45) * (0.4 + 0.6 * Math.abs(Math.sin(i * 1.3 + seed)))})`);
      ctx.lineWidth = o.rimW || 1.3;
      ctx.strokeStyle = g;
      ctx.stroke();
    }
    ctx.clip();
    // inner glow: the body lit from within, brightest a little above centre
    const gl = o.glow ?? 0.24;
    if (gl) {
      const gg = ctx.createRadialGradient(cx, cy - h * 0.15, 0, cx, cy, Math.max(w, h) * 0.6);
      gg.addColorStop(0, `rgba(${col},${gl})`); gg.addColorStop(0.5, `rgba(${col},${gl * 0.35})`); gg.addColorStop(1, `rgba(${col},0)`);
      ctx.fillStyle = gg; ctx.fillRect(x0, y0, w, h);
    }
    const gap = o.gap || Math.max(w, h) / 34, ang = o.angle ?? 0.6, c = Math.cos(ang), sn = Math.sin(ang), L = Math.hypot(w, h);
    ctx.beginPath();
    for (let d = -L / 2; d <= L / 2; d += gap) {
      ctx.moveTo(cx + c * d - sn * L, cy + sn * d + c * L);
      ctx.lineTo(cx + c * d + sn * L, cy + sn * d - c * L);
    }
    ctx.lineWidth = 0.5; ctx.strokeStyle = o.line || 'rgba(220,235,255,0.07)'; ctx.stroke();
    const n = o.speck ?? 60;
    for (let i = 0; i < n; i++) dot(ctx, x0 + w * hash(i, seed), y0 + h * hash(i + 99, seed), 0.5 + hash(i + 7, seed), `rgba(${col},${0.08 + 0.22 * hash(i + 3, seed)})`);
    const m = o.motes ?? 18;
    for (let i = 0; i < m; i++) {
      const y = y1 - h * frac(hash(i + 50, seed) + t * 0.04 * (0.5 + hash(i + 60, seed)));
      const a = 0.25 + 0.6 * Math.max(0, Math.sin(t * 2 + i * 1.7));
      dot(ctx, x0 + w * hash(i + 70, seed) + Math.sin(t + i) * w * 0.02, y, 1.1, `rgba(${col},${a})`);
    }
    // a few bright points that twinkle, like the light organs on the first creatures
    const k = o.twinkle ?? 4, sz = Math.min(w, h);
    for (let i = 0; i < k; i++) {
      const tw = Math.max(0, Math.sin(t * 1.7 + i * 2.3 + seed)) ** 3, x = x0 + w * (0.2 + 0.6 * hash(i + 200, seed)), y = y0 + h * (0.2 + 0.6 * hash(i + 300, seed));
      if (tw > 0.05) halo(ctx, x, y, sz * 0.09 * tw, `rgba(${col},${0.5 * tw})`);
      dot(ctx, x, y, 1.4, `rgba(255,255,255,${0.25 + 0.7 * tw})`);
    }
    ctx.restore();
  }

  /* ================================================================
   * SPECIES — each draws around its own origin in pixel units of r.
   * box = [x0, y0, x1, y1] extent in r units (used for framing + centering).
   * ================================================================ */

  class Medusa {
    constructor(r) {
      this.r = r; this.ph = rand(0, TAU);
      this.taxon = 'MEDUSOZOA';
      this.box = [-1.85, -1.9, 1.85, 2.95];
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
      this.box = [-0.7, -1.9, 0.7, 2.85];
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

  /* ================================================================
   * BATCH 2 — moon jelly, giant siphonophore, beroe, firefly squid,
   * vampire squid, dumbo octopus, viperfish. Same units: r, box in r.
   * ================================================================ */

  class MoonJelly {
    constructor(r) {
      this.r = r; this.ph = rand(0, TAU);
      this.taxon = 'AURELIA';
      this.box = [-1.65, -0.75, 1.65, 1.15];
      this.fringe = Array.from({ length: 96 }, (_, i) => ({ u: -1 + (2 * i) / 95, len: rand(0.16, 0.34), off: rand(0, TAU) }));
      this.arms = [-0.16, -0.05, 0.05, 0.16].map((u) => ({ u, len: rand(0.75, 1), off: rand(0, TAU) }));
      this.motes = Array.from({ length: 40 }, () => ({ u: rand(-1, 1), v: rand(0.1, 0.9), f: rand(0, TAU) }));
    }

    geo(t) {
      const p = Math.sin(t * 1.3 + this.ph), r = this.r;
      return { p, rx: r * 1.35 * (1 + 0.07 * p), ry: r * 0.52 * (1 - 0.1 * p), y0: 0 };
    }

    rimPt(u, g) { return { x: u * g.rx, y: g.y0 + Math.sqrt(Math.max(0, 1 - u * u)) * g.ry * 0.16 }; }

    armPt(a, k, t, g) {
      const r = this.r;
      return { x: a.u * g.rx * 1.3 + Math.sin(t * 1.1 + a.off + k * 3) * k * r * 0.22, y: g.y0 + r * 0.1 + k * a.len * r };
    }

    gonads(t, g) {
      // four horseshoes on the bell, drawn in perspective around the centre
      return [0, 1, 2, 3].map((i) => {
        const a = (i / 4) * TAU + Math.PI / 4 + t * 0.05;
        return { x: Math.cos(a) * g.rx * 0.33, y: g.y0 - g.ry * 0.5 + Math.sin(a) * g.ry * 0.28, a, front: Math.sin(a) > 0 };
      });
    }

    draw(ctx, t) {
      const r = this.r, g = this.geo(t), { rx, ry, y0 } = g;
      halo(ctx, 0, y0 - ry * 0.3, r * 2.4, 'rgba(120,140,255,0.13)');
      ctx.lineCap = 'round';

      // oral arms: short frilled ribbons under the centre
      for (const a of this.arms) {
        const pts = limb(ctx, (k) => this.armPt(a, k, t, g), 18, (k) => (1 - k) * r * 0.08 + 0.8, (k) => `rgba(220,215,255,${0.45 - k * 0.3})`);
        ctx.beginPath();
        for (let i = 2; i < pts.length; i += 2) {
          const n = normalAt(pts, i), f = (1 - i / pts.length) * r * 0.09 * (0.6 + 0.4 * Math.sin(i * 1.7 + t * 3 + a.off));
          ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(pts[i].x + n.x * f, pts[i].y + n.y * f + f * 0.4);
          ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(pts[i].x - n.x * f, pts[i].y - n.y * f + f * 0.4);
        }
        ctx.lineWidth = 0.7; ctx.strokeStyle = 'rgba(230,215,255,0.25)'; ctx.stroke();
      }

      // marginal fringe: a curtain of very fine short tentacles
      ctx.beginPath();
      for (const f of this.fringe) {
        const b = this.rimPt(f.u, g), L = f.len * r;
        ctx.moveTo(b.x, b.y);
        ctx.quadraticCurveTo(b.x + Math.sin(t * 2 + f.off) * L * 0.3, b.y + L * 0.5, b.x + f.u * L * 0.25 + Math.sin(t * 1.6 + f.off) * L * 0.35, b.y + L);
      }
      ctx.lineWidth = 0.5; ctx.strokeStyle = 'rgba(200,215,255,0.32)'; ctx.stroke();
      for (let i = 0; i < this.fringe.length; i += 2) { // beads at the tips of the fringe
        const f = this.fringe[i], b = this.rimPt(f.u, g), L = f.len * r;
        dot(ctx, b.x + f.u * L * 0.25 + Math.sin(t * 1.6 + f.off) * L * 0.35, b.y + L, 0.8, 'rgba(215,230,255,0.5)');
      }

      // bell: a wide shallow saucer
      ctx.beginPath();
      ctx.ellipse(0, y0, rx, ry, 0, Math.PI, 0);
      ctx.ellipse(0, y0, rx, ry * 0.16, 0, 0, Math.PI);
      const gr = ctx.createRadialGradient(0, y0 - ry * 0.6, 0, 0, y0 - ry * 0.3, rx);
      gr.addColorStop(0, 'rgba(235,240,255,0.42)');
      gr.addColorStop(0.5, 'rgba(170,185,255,0.2)');
      gr.addColorStop(1, 'rgba(110,110,255,0.07)');
      ctx.shadowColor = 'rgba(150,175,255,0.6)'; ctx.shadowBlur = r * 0.3;
      ctx.fillStyle = gr; ctx.fill(); ctx.shadowBlur = 0;
      ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(220,232,255,0.45)'; ctx.stroke();
      skin(ctx, [-rx, y0 - ry, rx, y0 + ry * 0.16], t, { seed: 2, hue: 230, speck: 80, motes: 16, angle: 1.4 });

      // branching radial canals, seen across the top of the bell
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * TAU + t * 0.05, ex = Math.cos(a), ey = Math.sin(a);
        const sx = ex * rx * 0.18, sy = y0 - ry * 0.5 + ey * ry * 0.14, tx = ex * rx * 0.97, ty = y0 - ry * 0.5 + ey * ry * 0.6;
        const top = y0 - Math.sqrt(Math.max(0, 1 - ex * ex)) * ry; // stay on the dome
        const fy = Math.min(ty, y0), my = Math.max(top, (sy + fy) / 2);
        ctx.moveTo(sx, sy); ctx.quadraticCurveTo((sx + tx) / 2, my, tx, fy);
        if (i % 2) { // adradial canals fork near the rim
          ctx.moveTo(lerp(sx, tx, 0.6), lerp(sy, fy, 0.6)); ctx.lineTo(tx + ey * rx * 0.06, fy);
          ctx.moveTo(lerp(sx, tx, 0.6), lerp(sy, fy, 0.6)); ctx.lineTo(tx - ey * rx * 0.06, fy);
        }
      }
      ctx.lineWidth = 0.6; ctx.strokeStyle = 'rgba(235,240,255,0.2)'; ctx.stroke();

      // ring canal and rhopalia
      ctx.beginPath(); ctx.ellipse(0, y0, rx * 0.98, ry * 0.15, 0, 0, TAU);
      ctx.lineWidth = 0.8; ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.stroke();
      for (let i = 0; i < 8; i++) {
        const u = Math.cos((i / 8) * TAU + 0.2), p = this.rimPt(u, g);
        dot(ctx, p.x, p.y, 1.6, `rgba(170,255,255,${0.45 + 0.5 * Math.max(0, Math.sin(t * 2.5 + i))})`);
      }

      // the four horseshoe gonads: the moon jelly's signature
      for (const s of this.gonads(t, g)) {
        const back = s.front ? 1 : 0.55;
        halo(ctx, s.x, s.y, rx * 0.17, `rgba(255,140,220,${0.2 * back})`);
        ctx.beginPath();
        ctx.ellipse(s.x, s.y, rx * 0.1, ry * 0.22, 0, s.a + 0.85, s.a + TAU - 0.85);
        ctx.lineWidth = 5; ctx.strokeStyle = `rgba(255,140,225,${0.28 * back})`; ctx.stroke();
        ctx.lineWidth = 1.4; ctx.strokeStyle = `rgba(255,225,250,${0.7 * back})`; ctx.stroke();
      }
      dot(ctx, 0, y0 - ry * 0.5, r * 0.05, 'rgba(240,230,255,0.4)'); // mouth seen through the bell

      for (const m of this.motes) {
        const a = 0.12 + 0.5 * Math.max(0, Math.sin(t * 1.6 + m.f));
        dot(ctx, m.u * rx * 0.85 * Math.sqrt(1 - m.v * m.v), y0 - m.v * ry * 0.85, 0.9, `rgba(210,240,255,${a})`);
      }
    }

    anchors(t) {
      const r = this.r, g = this.geo(t), { rx, ry, y0 } = g, gs = this.gonads(t, g);
      const front = gs.find((s) => s.front) || gs[0];
      return [
        { x: front.x, y: front.y, label: 'GONAD' },
        { x: 0, y: y0 - ry * 0.85, label: 'MESOGLEA' },
        { ...this.rimPt(-0.92, g), label: 'RHOPALIUM' },
        { x: rx * 0.7, y: y0 - ry * 0.45, label: 'RADIAL-CANAL' },
        { ...this.rimPt(0.97, g), label: 'RING-CANAL' },
        { x: this.rimPt(0.5, g).x, y: y0 + r * 0.22, label: 'FRINGE' },
        { ...this.armPt(this.arms[2], 0.7, t, g), label: 'ORAL-ARM' },
        { x: 0, y: y0 + r * 0.05, label: 'MANUBRIUM' },
      ];
    }
  }

  class GiantSiphonophore {
    constructor(r) {
      this.r = r; this.ph = rand(0, TAU);
      this.taxon = 'PRAYA';
      this.box = [-1.25, -1.4, 1.2, 4.3];
      this.units = Array.from({ length: 15 }, (_, i) => ({ k: 0.08 + (i / 14) * 0.88, len: rand(0.55, 0.9), off: rand(0, TAU), side: i % 2 ? 1 : -1 }));
    }

    stem(k, t) {
      const r = this.r;
      return { x: Math.sin(k * 3.2 - t * 0.55 + this.ph) * r * 0.6 * Math.sqrt(k), y: -0.55 * r + k * 4.1 * r };
    }

    tentPt(u, k, t) {
      const b = this.stem(u.k, t), r = this.r;
      return { x: b.x + u.side * k * r * 0.25 + Math.sin(t * 1.4 + u.off + k * 4) * k * r * 0.3, y: b.y + k * u.len * r };
    }

    draw(ctx, t) {
      const r = this.r;
      ctx.lineCap = 'round';

      // stem: a single glowing thread
      ctx.beginPath();
      for (let i = 0; i <= 60; i++) { const p = this.stem(i / 60, t); i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); }
      ctx.lineWidth = 1.6; ctx.strokeStyle = 'rgba(200,225,255,0.55)'; ctx.stroke();

      // repeated units (cormidia): bract, feeding polyp, fishing tentacle
      for (const u of this.units) {
        const b = this.stem(u.k, t), glow = 0.5 + 0.5 * Math.sin(t * 2 - u.k * 9);
        halo(ctx, b.x, b.y, r * 0.22, `rgba(110,170,255,${0.12 + 0.12 * glow})`);
        // fishing tentacle with side threads
        ctx.beginPath();
        let prev = null;
        for (let i = 0; i <= 20; i++) {
          const p = this.tentPt(u, i / 20, t);
          i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y);
          if (i % 3 === 0 && i && prev) { ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + u.side * r * 0.06, p.y + r * 0.05); ctx.moveTo(p.x, p.y); }
          prev = p;
        }
        ctx.lineWidth = 0.7; ctx.strokeStyle = 'rgba(190,215,255,0.42)'; ctx.stroke();
        for (let i = 3; i <= 20; i += 3) { const q = this.tentPt(u, i / 20, t); dot(ctx, q.x + u.side * r * 0.06, q.y + r * 0.05, 0.9, 'rgba(200,225,255,0.5)'); } // tentilla beads
        // bract: a clear leaf over the unit
        const bx = b.x - u.side * r * 0.08;
        ctx.beginPath();
        ctx.ellipse(bx, b.y - r * 0.03, r * 0.13, r * 0.07, u.side * 0.5, 0, TAU);
        ctx.fillStyle = 'rgba(170,200,255,0.12)'; ctx.fill();
        ctx.lineWidth = 0.8; ctx.strokeStyle = 'rgba(210,230,255,0.4)'; ctx.stroke();
        // feeding polyp
        ctx.beginPath();
        ctx.moveTo(b.x, b.y); ctx.quadraticCurveTo(b.x + u.side * r * 0.04, b.y + r * 0.08, b.x + u.side * r * 0.02, b.y + r * 0.15);
        ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,220,200,0.35)'; ctx.stroke();
        dot(ctx, b.x, b.y, 1.6, `rgba(150,210,255,${0.5 + 0.5 * glow})`);
      }

      // two swimming bells at the front, pulsing in turn
      for (const side of [-1, 1]) {
        const beat = 1 + 0.08 * Math.sin(t * 3 + (side > 0 ? Math.PI : 0)), x = side * r * 0.3, y = -0.85 * r;
        halo(ctx, x, y, r * 0.6, 'rgba(140,170,255,0.12)');
        ctx.beginPath();
        ctx.ellipse(x, y, r * 0.3 * beat, r * 0.42 / beat, side * 0.18, 0, TAU);
        const gr = ctx.createRadialGradient(x, y - r * 0.15, 0, x, y, r * 0.45);
        gr.addColorStop(0, 'rgba(225,235,255,0.3)'); gr.addColorStop(1, 'rgba(120,140,255,0.06)');
        ctx.shadowColor = 'rgba(150,180,255,0.6)'; ctx.shadowBlur = r * 0.2;
        ctx.fillStyle = gr; ctx.fill(); ctx.shadowBlur = 0;
        ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(220,232,255,0.5)'; ctx.stroke();
        skin(ctx, [x - 0.3 * r, y - 0.42 * r, x + 0.3 * r, y + 0.42 * r], t, { seed: 3 + side, hue: 220, speck: 30, motes: 6, rim: 0.4 });
        // inner swimming cavity and oil canal
        ctx.beginPath(); ctx.ellipse(x + side * r * 0.03, y + r * 0.06, r * 0.17 * beat, r * 0.26 / beat, side * 0.18, 0, TAU);
        ctx.lineWidth = 0.8; ctx.strokeStyle = 'rgba(200,220,255,0.3)'; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x, y - r * 0.3); ctx.quadraticCurveTo(x - side * r * 0.12, y, x - side * r * 0.04, y + r * 0.32);
        ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(255,230,180,0.35)'; ctx.stroke();
      }
    }

    anchors(t) {
      const r = this.r, u = this.units, s = (k) => this.stem(k, t);
      return [
        { x: -0.3 * r, y: -1.1 * r, label: 'NECTOPHORE' },
        { x: 0.32 * r, y: -0.75 * r, label: 'SOMATOCYST' },
        { ...s(0.35), label: 'STEM' },
        { x: s(u[3].k).x - u[3].side * r * 0.08, y: s(u[3].k).y, label: 'BRACT' },
        { x: s(u[6].k).x, y: s(u[6].k).y + r * 0.12, label: 'GASTROZOOID' },
        { ...this.tentPt(u[9], 0.8, t), label: 'TENTACLE' },
        { ...s(u[12].k), label: 'CORMIDIUM' },
      ];
    }
  }

  class Beroe {
    constructor(r) {
      this.r = r; this.ph = rand(0, TAU);
      this.taxon = 'BEROE';
      this.box = [-0.95, -1.45, 0.95, 1.3];
      this.branches = Array.from({ length: 8 }, () => Array.from({ length: 7 }, () => ({ s: rand(0.18, 0.9), side: Math.random() < 0.5 ? -1 : 1, len: rand(0.06, 0.16) })));
    }

    // body outline: rounded top, widening sack, wide mouth at the bottom
    half(s, t) {
      const r = this.r, open = 1 + 0.06 * Math.sin(t * 1.2 + this.ph);
      return r * (0.6 * Math.sqrt(Math.sin(Math.min(1, s * 1.45) * Math.PI / 2)) + 0.12 * s) * (s > 0.7 ? lerp(1, open, (s - 0.7) / 0.3) : 1);
    }
    yAt(s) { return this.r * (-1.3 + s * 2.4); }

    rowPt(i, s, t) {
      const phi = (i / 8) * TAU + t * 0.22;
      return { x: Math.cos(phi) * this.half(s, t) * 0.96, y: this.yAt(s), depth: Math.sin(phi) };
    }

    draw(ctx, t) {
      const r = this.r;
      halo(ctx, 0, 0, r * 2.2, 'rgba(255,150,200,0.08)');

      // sack
      ctx.beginPath();
      for (let i = 0; i <= 40; i++) { const s = i / 40; ctx.lineTo(this.half(s, t), this.yAt(s)); }
      for (let i = 40; i >= 0; i--) { const s = i / 40; ctx.lineTo(-this.half(s, t), this.yAt(s)); }
      ctx.closePath();
      const gr = ctx.createLinearGradient(0, this.yAt(0), 0, this.yAt(1));
      gr.addColorStop(0, 'rgba(255,200,225,0.2)'); gr.addColorStop(1, 'rgba(255,150,200,0.06)');
      ctx.shadowColor = 'rgba(255,170,210,0.5)'; ctx.shadowBlur = r * 0.25;
      ctx.fillStyle = gr; ctx.fill(); ctx.shadowBlur = 0;
      ctx.lineWidth = 1.1; ctx.strokeStyle = 'rgba(255,220,235,0.45)'; ctx.stroke();
      skin(ctx, [-0.75 * r, this.yAt(0), 0.75 * r, this.yAt(1)], t, { seed: 4, hue: 320, dot: '255,220,240', speck: 70, motes: 20, angle: 0 });

      // big gut cavity
      ctx.beginPath();
      for (let i = 4; i <= 40; i++) { const s = i / 40; ctx.lineTo(this.half(s, t) * 0.7, this.yAt(s)); }
      for (let i = 40; i >= 4; i--) { const s = i / 40; ctx.lineTo(-this.half(s, t) * 0.7, this.yAt(s)); }
      ctx.closePath();
      ctx.fillStyle = 'rgba(255,170,210,0.06)'; ctx.fill();
      ctx.lineWidth = 0.6; ctx.strokeStyle = 'rgba(255,200,225,0.18)'; ctx.stroke();

      // branching canals between the comb rows: Beroe's signature network
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const d = this.rowPt(i + 0.5, 0.5, t).depth;
        if (d < -0.2) continue;
        for (let k = 0.12; k < 0.92; k += 0.04) {
          const a = this.rowPt(i + 0.5, k, t), b = this.rowPt(i + 0.5, k + 0.04, t);
          ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
        }
        for (const br of this.branches[i]) {
          const a = this.rowPt(i + 0.5, br.s, t), w = this.half(br.s, t) * br.len * 2;
          ctx.moveTo(a.x, a.y); ctx.lineTo(a.x + br.side * w, a.y + w * 0.6);
          ctx.moveTo(a.x + br.side * w * 0.6, a.y + w * 0.36); ctx.lineTo(a.x + br.side * w * 0.9, a.y + w * 0.1);
        }
      }
      ctx.lineWidth = 0.7; ctx.strokeStyle = 'rgba(255,190,220,0.22)'; ctx.stroke();

      // eight iridescent comb rows
      for (let i = 0; i < 8; i++) {
        const front = this.rowPt(i, 0.5, t).depth > 0 ? 1 : 0.3;
        for (let j = 0; j < 26; j++) {
          const s = 0.06 + j * (0.82 / 25), p = this.rowPt(i, s, t);
          const L = this.half(s, t) * 0.12, beat = Math.max(0, Math.sin(s * 18 - t * 6 + i * 0.7));
          const hue = (((s * 300 + i * 45 - t * 120) % 360) + 360) % 360, a = (0.2 + 0.8 * beat * beat) * front;
          ctx.beginPath(); ctx.moveTo(p.x - L, p.y); ctx.lineTo(p.x + L, p.y);
          ctx.lineWidth = 2; ctx.strokeStyle = `hsla(${hue},100%,68%,${a})`; ctx.stroke();
          if (beat > 0.75 && front === 1) halo(ctx, p.x, p.y, r * 0.08, `hsla(${hue},100%,70%,${0.3 * beat})`);
        }
      }

      // mouth: wide lips with shimmering macrocilia
      const my = this.yAt(1), mw = this.half(1, t);
      ctx.beginPath(); ctx.ellipse(0, my, mw, r * 0.09, 0, 0, TAU);
      ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(255,225,240,0.55)'; ctx.stroke();
      ctx.beginPath();
      for (let i = 0; i < 40; i++) {
        const a = (i / 40) * TAU, x = Math.cos(a) * mw, y = my + Math.sin(a) * r * 0.09;
        ctx.moveTo(x, y); ctx.lineTo(x, y - r * (0.04 + 0.02 * Math.sin(t * 8 + i)));
      }
      ctx.lineWidth = 0.6; ctx.strokeStyle = 'rgba(255,235,245,0.35)'; ctx.stroke();

      // statocyst and polar fields at the top
      const sy = this.yAt(0);
      halo(ctx, 0, sy + 3, r * 0.14, 'rgba(255,240,250,0.4)');
      dot(ctx, 0, sy + 4, 2.4, 'rgba(255,255,255,0.95)');
      for (const side of [-1, 1]) {
        ctx.beginPath(); ctx.ellipse(side * r * 0.1, sy + r * 0.08, r * 0.08, r * 0.025, side * 0.5, 0, TAU);
        ctx.lineWidth = 0.8; ctx.strokeStyle = 'rgba(255,230,240,0.45)'; ctx.stroke();
      }
    }

    anchors(t) {
      const r = this.r;
      let front = 0;
      for (let i = 1; i < 8; i++) if (this.rowPt(i, 0.5, t).depth > this.rowPt(front, 0.5, t).depth) front = i;
      return [
        { x: 0, y: this.yAt(0) + 4, label: 'STATOCYST' },
        { x: r * 0.1, y: this.yAt(0) + r * 0.08, label: 'POLAR-FIELD' },
        { ...this.rowPt(front, 0.4, t), label: 'COMB-ROW' },
        { ...this.rowPt(front + 0.5, 0.62, t), label: 'CANAL' },
        { x: 0, y: this.yAt(0.55), label: 'STOMODEUM' },
        { x: -this.half(1, t), y: this.yAt(1), label: 'LIP' },
        { x: 0, y: this.yAt(1) + r * 0.09, label: 'MOUTH' },
      ];
    }
  }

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

  class VampireSquid {
    constructor(r) {
      this.r = r; this.ph = rand(0, TAU);
      this.taxon = 'VAMPYROTEUTHIS';
      this.box = [-1.75, -1.75, 1.8, 2.15];
      this.arms = Array.from({ length: 8 }, (_, i) => ({ a: -1 + (2 * i) / 7, len: rand(1.45, 1.65), off: rand(0, TAU) }));
      this.skin = Array.from({ length: 60 }, () => ({ x: rand(-0.4, 0.4), y: rand(-1.55, -0.35), f: rand(0, TAU) }));
    }

    open(t) { return 0.75 + 0.25 * Math.sin(t * 0.9 + this.ph); } // the cloak slowly opens and closes

    armPt(a, k, t) {
      const r = this.r, spread = a.a * (0.55 + 0.5 * this.open(t)), curl = k * k * 0.6 * Math.sign(a.a || 1);
      const ang = spread + curl * (0.6 + 0.4 * Math.sin(t * 1.2 + a.off));
      return { x: Math.sin(ang) * k * a.len * r, y: -0.25 * r + Math.cos(ang) * k * a.len * r * 0.9 };
    }

    draw(ctx, t) {
      const r = this.r, flap = Math.sin(t * 2 + this.ph) * 0.25;
      halo(ctx, 0, -0.4 * r, 2.4 * r, 'rgba(200,90,150,0.1)');
      ctx.lineCap = 'round';

      // two long sensory filaments trailing below
      for (const side of [-1, 1]) {
        ctx.beginPath();
        for (let i = 0; i <= 30; i++) {
          const k = i / 30, x = side * r * (0.1 + k * 0.35) + Math.sin(t * 1.1 + k * 5 + side) * k * r * 0.25, y = -0.1 * r + k * 2.15 * r;
          i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
        }
        ctx.lineWidth = 0.8; ctx.strokeStyle = 'rgba(220,200,255,0.35)'; ctx.stroke();
      }

      // the cloak: webbing between neighbouring arms, out to most of their length
      const pts = this.arms.map((a) => Array.from({ length: 21 }, (_, i) => this.armPt(a, i / 20, t)));
      ctx.beginPath();
      ctx.moveTo(pts[0][0].x, pts[0][0].y);
      for (let i = 0; i <= 16; i++) ctx.lineTo(pts[0][i].x, pts[0][i].y);
      for (let a = 1; a < 8; a++) {
        const p0 = pts[a - 1][16], p1 = pts[a][16];
        ctx.quadraticCurveTo((p0.x + p1.x) / 2 * 0.86, (p0.y + p1.y) / 2 * 0.9 - r * 0.05, p1.x, p1.y);
      }
      for (let i = 16; i >= 0; i--) ctx.lineTo(pts[7][i].x, pts[7][i].y);
      ctx.closePath();
      const web = ctx.createRadialGradient(0, -0.25 * r, 0, 0, -0.25 * r, 1.6 * r);
      web.addColorStop(0, 'rgba(210,90,140,0.2)'); web.addColorStop(1, 'rgba(130,50,120,0.08)');
      ctx.fillStyle = web; ctx.fill();
      ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(255,170,210,0.45)'; ctx.stroke();
      skin(ctx, [-1.6 * r, -0.3 * r, 1.6 * r, 1.6 * r], t, { seed: 6, hue: 330, dot: '255,210,230', speck: 60, motes: 12, rim: 0.35, angle: 1.57 });
      ctx.beginPath(); // veins running out through the web
      for (let a = 1; a < 8; a++) {
        const p0 = pts[a - 1][14], p1 = pts[a][14];
        ctx.moveTo(pts[a][2].x, pts[a][2].y); ctx.quadraticCurveTo((pts[a][8].x + (p0.x + p1.x) / 2) / 2, (pts[a][8].y + (p0.y + p1.y) / 2) / 2, (p0.x + p1.x) / 2, (p0.y + p1.y) / 2);
      }
      ctx.lineWidth = 0.6; ctx.strokeStyle = 'rgba(255,200,225,0.25)'; ctx.stroke();

      // arms, lined on the inside with soft spines (cirri)
      for (const [i, a] of this.arms.entries()) {
        const p = pts[i];
        ctx.beginPath(); p.forEach((q, j) => (j ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)));
        ctx.lineWidth = 1.4; ctx.strokeStyle = 'rgba(255,190,220,0.5)'; ctx.stroke();
        ctx.beginPath();
        for (let j = 3; j < 18; j += 2) {
          const n = normalAt(p, j), L = r * 0.06;
          ctx.moveTo(p[j].x, p[j].y); ctx.lineTo(p[j].x + n.x * L, p[j].y + n.y * L);
          ctx.moveTo(p[j].x, p[j].y); ctx.lineTo(p[j].x - n.x * L, p[j].y - n.y * L);
        }
        ctx.lineWidth = 0.7; ctx.strokeStyle = 'rgba(255,235,245,0.4)'; ctx.stroke();
        // glowing arm tips
        const tip = p[20], f = 0.5 + 0.5 * Math.max(0, Math.sin(t * 2.2 + a.off));
        halo(ctx, tip.x, tip.y, r * 0.12, `rgba(120,200,255,${0.45 * f})`);
        dot(ctx, tip.x, tip.y, 1.8, `rgba(220,245,255,${0.6 + 0.4 * f})`);
      }

      // ear-like fins
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(side * 0.52 * r, -1.3 * r, 0.3 * r, 0.16 * r, side * (0.5 + flap), 0, TAU);
        ctx.fillStyle = 'rgba(230,110,160,0.14)'; ctx.fill();
        ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(255,180,215,0.5)'; ctx.stroke();
        // light organ at the base of each fin
        const g = 0.55 + 0.45 * Math.sin(t * 1.4 + side);
        halo(ctx, side * 0.3 * r, -1.22 * r, r * 0.2, `rgba(120,200,255,${0.45 * g})`);
        dot(ctx, side * 0.3 * r, -1.22 * r, 2.4, `rgba(220,245,255,${g})`);
      }

      // mantle
      ctx.beginPath(); ctx.ellipse(0, -0.95 * r, 0.42 * r, 0.68 * r, 0, 0, TAU);
      const gr = ctx.createRadialGradient(0, -1.2 * r, 0, 0, -0.95 * r, 0.7 * r);
      gr.addColorStop(0, 'rgba(255,170,205,0.32)'); gr.addColorStop(1, 'rgba(160,60,120,0.08)');
      ctx.shadowColor = 'rgba(255,120,180,0.5)'; ctx.shadowBlur = r * 0.25;
      ctx.fillStyle = gr; ctx.fill(); ctx.shadowBlur = 0;
      ctx.lineWidth = 1.1; ctx.strokeStyle = 'rgba(255,190,220,0.5)'; ctx.stroke();
      skin(ctx, [-0.42 * r, -1.63 * r, 0.42 * r, -0.27 * r], t, { seed: 7, hue: 330, dot: '255,210,230', speck: 40, motes: 8 });
      for (const s of this.skin) dot(ctx, s.x * r, s.y * r, 0.7, `rgba(255,200,230,${0.1 + 0.15 * Math.max(0, Math.sin(t + s.f))})`);

      // large eyes
      for (const side of [-1, 1]) {
        const ex = side * 0.28 * r, ey = -0.45 * r;
        halo(ctx, ex, ey, 0.2 * r, 'rgba(120,200,255,0.3)');
        ctx.beginPath(); ctx.arc(ex, ey, 0.11 * r, 0, TAU);
        ctx.lineWidth = 1.3; ctx.strokeStyle = 'rgba(170,225,255,0.75)'; ctx.stroke();
        ctx.beginPath(); ctx.arc(ex, ey, 0.065 * r, 0, TAU);
        ctx.fillStyle = 'rgba(90,170,255,0.4)'; ctx.fill();
        dot(ctx, ex, ey, 2.4, 'rgba(255,255,255,0.95)');
      }
    }

    anchors(t) {
      const r = this.r, a = this.arms;
      return [
        { x: 0.6 * r, y: -1.35 * r, label: 'FIN' },
        { x: -0.3 * r, y: -1.22 * r, label: 'PHOTOPHORE' },
        { x: 0.28 * r, y: -0.45 * r, label: 'OCELLUS' },
        { x: 0, y: -1.3 * r, label: 'MANTLE' },
        { ...this.armPt(a[2], 0.5, t), label: 'CIRRI' },
        { x: (this.armPt(a[4], 0.75, t).x + this.armPt(a[5], 0.75, t).x) / 2, y: this.armPt(a[4], 0.72, t).y, label: 'WEB' },
        { ...this.armPt(a[6], 1, t), label: 'ARM-TIP' },
        { x: -0.3 * r, y: 1.4 * r, label: 'FILAMENT' },
      ];
    }
  }

  class DumboOctopus {
    constructor(r) {
      this.r = r; this.ph = rand(0, TAU);
      this.taxon = 'GRIMPOTEUTHIS';
      this.box = [-1.3, -1.4, 1.3, 1.05];
      this.arms = Array.from({ length: 8 }, (_, i) => ({ u: -1 + (2 * i) / 7, off: rand(0, TAU) }));
      this.spots = Array.from({ length: 45 }, () => ({ a: rand(0, TAU), d: Math.sqrt(Math.random()), f: rand(0, TAU) }));
    }

    pulse(t) { return Math.sin(t * 1.5 + this.ph); }

    armPt(a, k, t) {
      const r = this.r, p = this.pulse(t), spread = 0.85 + 0.12 * p;
      return { x: a.u * (0.35 + k * 0.6) * r * spread + Math.sin(t * 1.3 + a.off + k * 3) * k * r * 0.05, y: 0.05 * r + k * (0.75 - 0.1 * p) * r * (1 - Math.abs(a.u) * 0.25) };
    }

    draw(ctx, t) {
      const r = this.r, flap = Math.sin(t * 2.4 + this.ph);
      halo(ctx, 0, -0.2 * r, 2 * r, 'rgba(255,170,200,0.1)');
      ctx.lineCap = 'round';

      // ear fins: the dumbo's flapping paddles
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.translate(side * 0.5 * r, -0.78 * r);
        ctx.rotate(side * (-0.35 + flap * 0.4));
        ctx.beginPath();
        ctx.ellipse(side * 0.32 * r, 0, 0.36 * r, 0.17 * r, 0, 0, TAU);
        ctx.fillStyle = 'rgba(255,190,210,0.18)'; ctx.fill();
        ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(255,215,230,0.55)'; ctx.stroke();
        ctx.beginPath();
        for (let i = 1; i < 6; i++) { ctx.moveTo(side * 0.05 * r, 0); ctx.lineTo(side * (0.1 + i * 0.1) * r, (i - 3) * 0.04 * r); }
        ctx.lineWidth = 0.5; ctx.strokeStyle = 'rgba(255,225,235,0.25)'; ctx.stroke();
        ctx.restore();
      }

      // skirt of webbed arms
      const tips = this.arms.map((a) => this.armPt(a, 1, t));
      ctx.beginPath();
      ctx.moveTo(-0.55 * r, -0.1 * r);
      ctx.lineTo(tips[0].x, tips[0].y);
      for (let i = 1; i < 8; i++) {
        const p0 = tips[i - 1], p1 = tips[i];
        ctx.quadraticCurveTo((p0.x + p1.x) / 2, (p0.y + p1.y) / 2 - 0.12 * r, p1.x, p1.y);
      }
      ctx.lineTo(0.55 * r, -0.1 * r);
      ctx.closePath();
      const sk = ctx.createLinearGradient(0, -0.1 * r, 0, 0.8 * r);
      sk.addColorStop(0, 'rgba(255,190,215,0.24)'); sk.addColorStop(1, 'rgba(255,150,190,0.08)');
      ctx.fillStyle = sk; ctx.fill();
      ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(255,210,228,0.5)'; ctx.stroke();
      skin(ctx, [-1 * r, -0.1 * r, 1 * r, 0.85 * r], t, { seed: 8, hue: 340, dot: '255,225,235', speck: 40, motes: 8, angle: 1.57 });

      // arms inside the web, each lined with paired cirri
      for (const a of this.arms) {
        const p = Array.from({ length: 13 }, (_, i) => this.armPt(a, (i / 12) * 1.08, t));
        ctx.beginPath(); p.forEach((q, j) => (j ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)));
        ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(255,215,232,0.45)'; ctx.stroke();
        for (let j = 2; j < 12; j += 2) {
          const n = normalAt(p, j);
          dot(ctx, p[j].x + n.x * 2, p[j].y + n.y * 2, 0.8, 'rgba(255,240,245,0.5)');
          dot(ctx, p[j].x - n.x * 2, p[j].y - n.y * 2, 0.8, 'rgba(255,240,245,0.5)');
        }
      }

      // round head and mantle
      ctx.beginPath(); ctx.ellipse(0, -0.42 * r, 0.62 * r, 0.7 * r * (1 - 0.03 * this.pulse(t)), 0, 0, TAU);
      const gr = ctx.createRadialGradient(-0.15 * r, -0.75 * r, 0, 0, -0.42 * r, 0.75 * r);
      gr.addColorStop(0, 'rgba(255,225,235,0.45)'); gr.addColorStop(0.6, 'rgba(255,170,200,0.2)'); gr.addColorStop(1, 'rgba(220,120,170,0.08)');
      ctx.shadowColor = 'rgba(255,170,200,0.6)'; ctx.shadowBlur = r * 0.3;
      ctx.fillStyle = gr; ctx.fill(); ctx.shadowBlur = 0;
      ctx.lineWidth = 1.1; ctx.strokeStyle = 'rgba(255,220,232,0.55)'; ctx.stroke();
      skin(ctx, [-0.62 * r, -1.12 * r, 0.62 * r, 0.28 * r], t, { seed: 9, hue: 340, dot: '255,225,235', speck: 50, motes: 12 });
      for (const s of this.spots) {
        dot(ctx, Math.cos(s.a) * s.d * 0.55 * r, -0.42 * r + Math.sin(s.a) * s.d * 0.62 * r, 0.8, `rgba(255,230,240,${0.08 + 0.15 * Math.max(0, Math.sin(t + s.f))})`);
      }

      // big gentle eyes
      for (const side of [-1, 1]) {
        const ex = side * 0.27 * r, ey = -0.28 * r;
        halo(ctx, ex, ey, 0.17 * r, 'rgba(160,220,255,0.3)');
        ctx.beginPath(); ctx.arc(ex, ey, 0.1 * r, 0, TAU);
        ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(210,240,255,0.75)'; ctx.stroke();
        dot(ctx, ex, ey + 0.01 * r, 0.05 * r, 'rgba(120,190,255,0.45)');
        dot(ctx, ex - 0.03 * r, ey - 0.03 * r, 1.4, 'rgba(255,255,255,1)');
      }
      // siphon
      ctx.beginPath(); ctx.moveTo(-0.05 * r, -0.02 * r); ctx.quadraticCurveTo(0, 0.12 * r, 0.05 * r, -0.02 * r);
      ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(255,225,235,0.45)'; ctx.stroke();
    }

    anchors(t) {
      const r = this.r, a = this.arms;
      return [
        { x: 0.85 * r, y: -0.9 * r, label: 'FIN' },
        { x: -0.27 * r, y: -0.28 * r, label: 'OCELLUS' },
        { x: 0.1 * r, y: -0.85 * r, label: 'MANTLE' },
        { x: 0, y: 0.05 * r, label: 'SIPHON' },
        { ...this.armPt(a[2], 0.55, t), label: 'CIRRI' },
        { x: (this.armPt(a[4], 1, t).x + this.armPt(a[5], 1, t).x) / 2, y: this.armPt(a[4], 0.9, t).y, label: 'WEB' },
        { ...this.armPt(a[7], 1.05, t), label: 'ARM-TIP' },
      ];
    }
  }

  class Viperfish {
    constructor(r) {
      this.r = r; this.ph = rand(0, TAU);
      this.taxon = 'CHAULIODUS';
      this.box = [-1.7, -1.2, 1.8, 0.55];
      this.skin = Array.from({ length: 50 }, () => ({ x: rand(-1.1, 1.2), y: rand(-0.16, 0.14) }));
    }

    // body edges along x (r units): head on the left, tail on the right
    top(x) { return -0.27 * Math.sin(Math.PI * clamp01((x + 1.55) / 2.85)) ** 0.7 - 0.02; }
    bot(x) { return 0.23 * Math.sin(Math.PI * clamp01((x + 1.55) / 2.85)) ** 0.8; }
    bend(x, t) { return Math.sin(t * 1.6 + x * 1.4 + this.ph) * 0.05 * clamp01((x + 0.6) / 2); }

    lurePt(t) {
      const r = this.r, sway = Math.sin(t * 0.9 + this.ph);
      return { x: (-0.35 + sway * 0.05) * r, y: (-0.92 + Math.cos(t * 0.9) * 0.03) * r };
    }

    draw(ctx, t) {
      const r = this.r, jaw = 0.04 * Math.sin(t * 0.7 + this.ph);
      const P = (x, y) => [x * r, (y + this.bend(x, t)) * r];
      const lure = this.lurePt(t), glow = 0.7 + 0.3 * Math.sin(t * 2.6);
      halo(ctx, lure.x, lure.y, r * 0.9, `rgba(120,200,255,${0.12 * glow})`);
      halo(ctx, -0.3 * r, 0, r * 1.8, 'rgba(110,150,255,0.08)');
      ctx.lineCap = 'round';

      // caudal fin
      const tb = P(1.3, -0.01), tw = Math.sin(t * 1.6 + this.ph) * 0.2;
      ctx.beginPath();
      ctx.moveTo(...tb);
      ctx.quadraticCurveTo(tb[0] + 0.25 * r, tb[1] - 0.15 * r, tb[0] + 0.42 * r, tb[1] - (0.3 - tw) * r);
      ctx.lineTo(tb[0] + 0.3 * r, tb[1]);
      ctx.lineTo(tb[0] + 0.42 * r, tb[1] + (0.28 + tw) * r);
      ctx.quadraticCurveTo(tb[0] + 0.25 * r, tb[1] + 0.12 * r, ...tb);
      ctx.fillStyle = 'rgba(130,180,255,0.08)'; ctx.fill();
      ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(180,210,255,0.45)'; ctx.stroke();
      ctx.beginPath(); // fin rays
      for (let i = 0; i < 9; i++) { const k = i / 8; ctx.moveTo(...tb); ctx.lineTo(tb[0] + lerp(0.42, 0.3, Math.sin(Math.PI * k)) * r, tb[1] + lerp(-(0.3 - tw), 0.28 + tw, k) * r); }
      ctx.lineWidth = 0.5; ctx.strokeStyle = 'rgba(190,220,255,0.3)'; ctx.stroke();

      // slim body, rim-lit
      ctx.beginPath();
      ctx.moveTo(...P(-1.55, -0.08));
      for (let x = -1.5; x <= 1.3; x += 0.05) ctx.lineTo(...P(x, this.top(x)));
      for (let x = 1.3; x >= -1.2; x -= 0.05) ctx.lineTo(...P(x, this.bot(x)));
      ctx.lineTo(...P(-1.5, 0.1 + jaw));
      ctx.lineTo(...P(-1.1, 0.0));
      ctx.closePath();
      const gr = ctx.createLinearGradient(0, -0.25 * r, 0, 0.2 * r);
      gr.addColorStop(0, 'rgba(70,110,190,0.2)'); gr.addColorStop(1, 'rgba(120,170,255,0.12)');
      ctx.fillStyle = gr; ctx.fill();
      ctx.shadowColor = 'rgba(130,190,255,0.8)'; ctx.shadowBlur = r * 0.12;
      ctx.lineWidth = 1.3; ctx.strokeStyle = 'rgba(180,215,255,0.6)'; ctx.stroke();
      skin(ctx, [-1.55 * r, -0.3 * r, 1.3 * r, 0.25 * r], t, { seed: 10, hue: 210, dot: '170,210,255', speck: 40, motes: 6, angle: 1.2, gap: r * 0.07 });
      ctx.shadowBlur = 0;
      for (const s of this.skin) dot(ctx, ...P(s.x, s.y), 0.6, 'rgba(180,210,255,0.16)');

      // dorsal ray: a long filament arching forward to a glowing lure
      ctx.beginPath();
      ctx.moveTo(...P(-0.95, this.top(-0.95)));
      ctx.bezierCurveTo(-0.95 * r, -0.75 * r, -0.6 * r, -1.0 * r, lure.x, lure.y);
      ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(190,225,255,0.5)'; ctx.stroke();
      halo(ctx, lure.x, lure.y, r * 0.18, `rgba(180,235,255,${0.6 * glow})`);
      dot(ctx, lure.x, lure.y, 2.4, 'rgba(255,255,255,1)');

      // fins: pectoral and small adipose
      ctx.beginPath();
      const pf = P(-0.85, 0.1);
      for (let i = 0; i < 5; i++) { const a = 0.4 + i * 0.12 + Math.sin(t * 2) * 0.08; ctx.moveTo(...pf); ctx.lineTo(pf[0] + Math.cos(a) * 0.35 * r, pf[1] + Math.sin(a) * 0.35 * r); }
      const af = P(0.95, this.top(0.95));
      ctx.moveTo(...af); ctx.lineTo(af[0] + 0.12 * r, af[1] - 0.08 * r); ctx.lineTo(af[0] + 0.2 * r, af[1]);
      ctx.lineWidth = 0.7; ctx.strokeStyle = 'rgba(180,215,255,0.35)'; ctx.stroke();

      // fangs: so long the lower ones reach past the eye when the mouth is shut
      const fang = (x0, y0, x1, y1, w) => {
        ctx.beginPath();
        ctx.moveTo(x0 * r - w, y0 * r); ctx.quadraticCurveTo((x0 + x1) / 2 * r - 0.04 * r, (y0 + y1) / 2 * r, x1 * r, y1 * r); ctx.lineTo(x0 * r + w, y0 * r);
        ctx.fillStyle = 'rgba(240,250,255,0.85)'; ctx.fill();
      };
      fang(-1.47, 0.12 + jaw, -1.36, -0.46, 0.035 * r);
      fang(-1.34, 0.09 + jaw, -1.22, -0.34, 0.028 * r);
      fang(-1.52, -0.08, -1.46, 0.28, 0.03 * r);
      fang(-1.37, -0.05, -1.33, 0.2, 0.022 * r);
      for (let i = 0; i < 6; i++) fang(-1.25 + i * 0.03, 0.03, -1.24 + i * 0.03, 0.08, 0.8);

      // eye
      const eye = P(-1.18, -0.1);
      halo(ctx, ...eye, 0.13 * r, 'rgba(150,220,255,0.35)');
      ctx.beginPath(); ctx.arc(...eye, 0.07 * r, 0, TAU);
      ctx.lineWidth = 1.1; ctx.strokeStyle = 'rgba(210,240,255,0.75)'; ctx.stroke();
      dot(ctx, ...eye, 1.8, 'rgba(255,255,255,0.95)');
      dot(ctx, ...P(-1.1, -0.04), 1.6, `rgba(120,200,255,${0.5 + 0.4 * glow})`); // light organ behind the eye

      // two rows of belly photophores, lit in a travelling wave
      for (const [row, dy] of [[0, -0.03], [1, -0.08]]) {
        for (let i = 0; i < 26; i++) {
          const x = -1.05 + i * 0.09;
          if (x > 1.2) break;
          const a = 0.25 + 0.75 * Math.max(0, Math.sin(t * 3.2 - i * 0.45 - row)) ** 2;
          dot(ctx, ...P(x, this.bot(x) + dy), 1.3, `rgba(110,190,255,${a})`);
        }
      }
    }

    anchors(t) {
      const r = this.r, l = this.lurePt(t), b = (x, y) => ({ x: x * r, y: (y + this.bend(x, t)) * r });
      return [
        { ...b(-1.37, -0.42), label: 'FANG' },
        { ...b(-1.18, -0.1), label: 'EYE' },
        { x: l.x, y: l.y, label: 'LURE' },
        { x: -0.75 * r, y: -0.82 * r, label: 'DORSAL-RAY' },
        { ...b(0.2, this.bot(0.2) - 0.03), label: 'PHOTOPHORE' },
        { ...b(-0.7, 0.28), label: 'PECTORAL-FIN' },
        { ...b(1.65, -0.02), label: 'CAUDAL-FIN' },
        { ...b(0.5, -0.05), label: 'LATERAL-LINE' },
      ];
    }
  }

  /* ================================================================
   * BATCH 3 — Atolla, crystal jelly, lion's mane, man o' war,
   * glass octopus, barreleye, gulper eel.
   * ================================================================ */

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

  // Crystal jelly: glass-clear bell, a hundred straight canals, green points of light round the rim
  class CrystalJelly {
    constructor(r) {
      this.r = r; this.ph = rand(0, TAU);
      this.taxon = 'AEQUOREA';
      this.box = [-1.5, -0.9, 1.5, 2.4];
      this.tent = Array.from({ length: 64 }, (_, i) => ({ u: -0.98 + (1.96 * i) / 63, len: rand(1.6, 2.3), off: rand(0, TAU) }));
      this.green = Array.from({ length: 40 }, (_, i) => ({ u: -0.97 + (1.94 * i) / 39, f: rand(0, TAU) }));
    }

    geo(t) {
      const p = Math.sin(t * 1.4 + this.ph), r = this.r;
      return { p, rx: r * 1.3 * (1 + 0.06 * p), ry: r * 0.72 * (1 - 0.08 * p), y0: 0 };
    }

    tentPt(tn, k, t, g) {
      const r = this.r;
      return { x: tn.u * g.rx * 0.97 + Math.sin(t * 1.3 + tn.off + k * 2.5) * k * r * 0.18, y: g.y0 + r * 0.04 + k * tn.len * r };
    }

    draw(ctx, t) {
      const r = this.r, g = this.geo(t), { rx, ry, y0 } = g;
      halo(ctx, 0, -0.3 * r, 2.2 * r, 'rgba(150,200,255,0.08)');
      ctx.lineCap = 'round';

      // long, very fine tentacles
      ctx.beginPath();
      for (const tn of this.tent) for (let i = 0; i <= 18; i++) { const p = this.tentPt(tn, i / 18, t, g); i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); }
      ctx.lineWidth = 0.45; ctx.strokeStyle = 'rgba(200,225,255,0.26)'; ctx.stroke();
      for (let j = 0; j < this.tent.length; j += 2) for (const k of [0.25, 0.5, 0.75, 0.95]) { // nematocyst beads
        const q = this.tentPt(this.tent[j], k, t, g); dot(ctx, q.x, q.y, 0.7, 'rgba(215,240,255,0.4)');
      }

      // short mouth tube
      ctx.beginPath(); ctx.ellipse(0, y0 + r * 0.1, r * 0.12, r * 0.22, 0, 0, TAU);
      ctx.fillStyle = 'rgba(220,240,255,0.12)'; ctx.fill();
      ctx.lineWidth = 0.8; ctx.strokeStyle = 'rgba(220,240,255,0.35)'; ctx.stroke();

      // glass bell: mostly outline, very little fill
      ctx.beginPath(); ctx.ellipse(0, y0, rx, ry, 0, Math.PI, 0); ctx.closePath();
      const gr = ctx.createRadialGradient(0, y0 - ry * 0.7, 0, 0, y0 - ry * 0.4, rx);
      gr.addColorStop(0, 'rgba(230,245,255,0.2)'); gr.addColorStop(1, 'rgba(150,190,255,0.04)');
      ctx.fillStyle = gr; ctx.fill();
      ctx.shadowColor = 'rgba(190,225,255,0.7)'; ctx.shadowBlur = r * 0.15;
      ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(225,240,255,0.6)'; ctx.stroke();
      skin(ctx, [-rx, y0 - ry, rx, y0], t, { seed: 12, hue: 150, dot: '220,255,235', speck: 70, motes: 16, angle: 1.57, line: 'rgba(220,240,255,0.05)' });
      ctx.shadowBlur = 0;

      // a hundred straight radial canals: its signature
      ctx.beginPath();
      for (let i = 0; i < 100; i++) {
        const u = -0.99 + (1.98 * i) / 99;
        ctx.moveTo(u * rx * 0.25, y0 - ry * 0.75 * Math.sqrt(1 - u * u * 0.06)); ctx.lineTo(u * rx * 0.99, y0);
      }
      ctx.lineWidth = 0.4; ctx.strokeStyle = 'rgba(215,235,255,0.28)'; ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, y0 - ry * 0.74, rx * 0.25, ry * 0.08, 0, 0, TAU);
      ctx.lineWidth = 0.8; ctx.strokeStyle = 'rgba(220,240,255,0.35)'; ctx.stroke();

      // green fluorescent points around the rim
      for (const p of this.green) {
        const a = 0.45 + 0.55 * Math.max(0, Math.sin(t * 2.2 + p.f)) ** 2, x = p.u * rx * 0.99, y = y0;
        halo(ctx, x, y, r * 0.07, `rgba(80,255,140,${0.35 * a})`);
        dot(ctx, x, y, 1.6, `rgba(170,255,190,${a})`);
      }
    }

    anchors(t) {
      const r = this.r, g = this.geo(t), { rx, ry, y0 } = g;
      return [
        { x: 0, y: y0 - ry * 0.9, label: 'MESOGLEA' },
        { x: rx * 0.55, y: y0 - ry * 0.35, label: 'RADIAL-CANAL' },
        { x: -rx * 0.75, y: y0, label: 'PHOTOCYTE' },
        { x: 0, y: y0 + r * 0.28, label: 'MANUBRIUM' },
        { ...this.tentPt(this.tent[48], 0.6, t, g), label: 'TENTACLE' },
        { x: rx * 0.98, y: y0, label: 'RING-CANAL' },
      ];
    }
  }

  // Lion's mane: eight-lobed amber bell over a huge mass of hair-like tentacles
  class LionsMane {
    constructor(r) {
      this.r = r; this.ph = rand(0, TAU);
      this.taxon = 'CYANEA';
      this.box = [-1.6, -1.05, 1.55, 3.3];
      this.hair = [];
      for (let c = 0; c < 8; c++) for (let j = 0; j < 16; j++) this.hair.push({ u: -0.86 + (c / 7) * 1.72 + rand(-0.06, 0.06), len: rand(2.4, 3.3), off: rand(0, TAU), c });
      this.frills = Array.from({ length: 6 }, (_, i) => ({ u: -0.32 + (0.64 * i) / 5, len: rand(1, 1.4), off: rand(0, TAU) }));
    }

    geo(t) {
      const p = Math.sin(t * 1 + this.ph), r = this.r;
      return { p, rx: r * 1.15 * (1 + 0.06 * p), ry: r * 0.75 * (1 - 0.07 * p), y0: -0.15 * r };
    }

    hairPt(h, k, t, g) {
      const r = this.r;
      return { x: h.u * g.rx * 0.85 + Math.sin(t * 0.9 + h.off + k * 2.2) * k * r * 0.35 + Math.sin(t * 0.4 + h.c) * k * k * r * 0.3, y: g.y0 + r * 0.12 + k * h.len * r };
    }

    draw(ctx, t) {
      const r = this.r, g = this.geo(t), { rx, ry, y0 } = g;
      halo(ctx, 0, y0, 2.4 * r, 'rgba(255,150,60,0.09)');
      ctx.lineCap = 'round';

      // the mane: eight clusters of long fine hair
      for (let c = 0; c < 8; c++) {
        ctx.beginPath();
        for (const h of this.hair) {
          if (h.c !== c) continue;
          for (let i = 0; i <= 22; i++) { const p = this.hairPt(h, i / 22, t, g); i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); }
        }
        ctx.lineWidth = 0.5; ctx.strokeStyle = `rgba(255,${190 + c * 6},140,0.22)`; ctx.stroke();
      }

      for (let i = 0; i < this.hair.length; i += 3) { // stinging cells catching the light
        const h = this.hair[i], k = frac(hash(i, 5) + t * 0.05), q = this.hairPt(h, k, t, g);
        dot(ctx, q.x, q.y, 0.9, `rgba(255,235,190,${0.2 + 0.5 * Math.max(0, Math.sin(t * 3 + i))})`);
      }

      // folded oral curtains
      for (const f of this.frills) {
        const pts = limb(ctx, (k) => ({ x: f.u * rx * 0.5 + Math.sin(t * 1.1 + f.off + k * 4) * k * r * 0.18, y: y0 + r * 0.1 + k * f.len * r }), 20,
          (k) => (1 - k) * r * 0.09 + 1, (k) => `rgba(255,170,110,${0.4 - 0.25 * k})`);
        ctx.beginPath();
        for (let i = 1; i < pts.length; i += 2) {
          const n = normalAt(pts, i), w = r * 0.07 * (1 - i / pts.length) * (0.6 + 0.4 * Math.sin(i + t * 3));
          ctx.moveTo(pts[i].x - n.x * w, pts[i].y - n.y * w); ctx.quadraticCurveTo(pts[i].x, pts[i].y + w, pts[i].x + n.x * w, pts[i].y + n.y * w);
        }
        ctx.lineWidth = 0.7; ctx.strokeStyle = 'rgba(255,200,150,0.25)'; ctx.stroke();
      }

      // bell with eight deep lobes
      ctx.beginPath();
      ctx.ellipse(0, y0, rx, ry, 0, Math.PI, 0);
      for (let i = 0; i < 8; i++) {
        const x1 = rx - (2 * rx * i) / 8, x2 = rx - (2 * rx * (i + 1)) / 8;
        ctx.bezierCurveTo(x1, y0 + r * 0.22, x2, y0 + r * 0.22, x2, y0);
      }
      ctx.closePath();
      const gr = ctx.createRadialGradient(0, y0 - ry * 0.5, 0, 0, y0 - ry * 0.3, rx);
      gr.addColorStop(0, 'rgba(255,210,140,0.45)'); gr.addColorStop(0.6, 'rgba(255,140,60,0.25)'); gr.addColorStop(1, 'rgba(200,70,30,0.1)');
      ctx.shadowColor = 'rgba(255,150,70,0.6)'; ctx.shadowBlur = r * 0.3;
      ctx.fillStyle = gr; ctx.fill(); ctx.shadowBlur = 0;
      ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(255,210,160,0.5)'; ctx.stroke();
      skin(ctx, [-rx, y0 - ry, rx, y0 + 0.22 * r], t, { seed: 13, hue: 35, span: 50, dot: '255,220,180', speck: 80, motes: 16, angle: 1.57 });
      // star-shaped pattern of radiating lines on top
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const u = -0.94 + (1.88 * i) / 15;
        ctx.moveTo(0, y0 - ry * 0.85); ctx.quadraticCurveTo(u * rx * 0.6, y0 - ry * 0.7, u * rx * 0.95, y0);
      }
      ctx.lineWidth = 0.6; ctx.strokeStyle = 'rgba(255,220,180,0.22)'; ctx.stroke();
    }

    anchors(t) {
      const r = this.r, g = this.geo(t), { rx, ry, y0 } = g;
      return [
        { x: 0, y: y0 - ry * 0.8, label: 'EXUMBRELLA' },
        { x: -rx * 0.75 + rx / 8, y: y0 + r * 0.16, label: 'LOBE' },
        { x: this.frills[3].u * rx * 0.5, y: y0 + r * 0.6, label: 'ORAL-CURTAIN' },
        { ...this.hairPt(this.hair[20], 0.55, t, g), label: 'TENTACLE' },
        { ...this.hairPt(this.hair[100], 0.85, t, g), label: 'NEMATOCYST' },
        { x: rx * 0.5, y: y0 - ry * 0.55, label: 'MESOGLEA' },
      ];
    }
  }

  // Portuguese man o' war: a gas float with a crest, riding the surface, blue coiled tentacles below
  class ManOWar {
    constructor(r) {
      this.r = r; this.ph = rand(0, TAU);
      this.taxon = 'PHYSALIA';
      this.box = [-1.6, -1.55, 1.55, 2.6];
      this.long = Array.from({ length: 9 }, (_, i) => ({ x: -0.55 + i * 0.13 + rand(-0.04, 0.04), len: i % 3 === 1 ? rand(2.6, 3) : rand(1.3, 2.1), off: rand(0, TAU), coil: rand(0.3, 0.7) }));
      this.polyps = Array.from({ length: 34 }, () => ({ x: rand(-0.6, 0.55), len: rand(0.18, 0.5), off: rand(0, TAU), pink: Math.random() < 0.4 }));
    }

    bob(t) { return Math.sin(t * 0.9 + this.ph) * 0.04 * this.r; }

    tentPt(tn, k, t) {
      const r = this.r, b = this.bob(t);
      // the fishing tentacles contract into coils near the top
      const coil = Math.max(0, 1 - k / tn.coil);
      return {
        x: tn.x * r + Math.sin(k * 26 + tn.off) * coil * r * 0.06 + Math.sin(t * 0.8 + tn.off + k * 3) * k * r * 0.3,
        y: -0.55 * r + b + k * tn.len * r * (1 - coil * 0.5),
      };
    }

    draw(ctx, t) {
      const r = this.r, b = this.bob(t), sway = Math.sin(t * 0.9 + this.ph) * 0.06;
      halo(ctx, 0, -0.75 * r, 1.8 * r, 'rgba(140,120,255,0.12)');
      ctx.lineCap = 'round';

      // the water surface
      ctx.beginPath();
      for (let x = -1.5; x <= 1.5; x += 0.05) {
        const y = -0.62 * r + Math.sin(x * 4 + t * 1.5) * 0.025 * r;
        x === -1.5 ? ctx.moveTo(x * r, y) : ctx.lineTo(x * r, y);
      }
      ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(170,210,255,0.3)'; ctx.stroke();
      for (let i = 0; i < 18; i++) { // light glinting on the surface
        const x = (-1.45 + i * 0.17) * r, a = Math.max(0, Math.sin(t * 2.4 + i * 1.9));
        dot(ctx, x, -0.62 * r + Math.sin(x / r * 4 + t * 1.5) * 0.025 * r, 1, `rgba(220,240,255,${0.15 + 0.6 * a * a})`);
      }

      // long fishing tentacles, beaded with stinging cells
      for (const tn of this.long) {
        const pts = [];
        ctx.beginPath();
        for (let i = 0; i <= 50; i++) { const p = this.tentPt(tn, i / 50, t); pts.push(p); i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); }
        ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(70,140,255,0.6)'; ctx.stroke();
        for (let i = 4; i < 50; i += 3) dot(ctx, pts[i].x, pts[i].y, 1.1, `rgba(120,180,255,${0.55 * (1 - i / 60)})`);
      }

      // cluster of feeding and reproductive polyps under the float
      ctx.beginPath();
      for (const p of this.polyps) {
        const x = p.x * r, y = -0.58 * r + b;
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + Math.sin(t * 1.6 + p.off) * r * 0.05, y + p.len * r * 0.5, x + Math.sin(t * 1.2 + p.off) * r * 0.08, y + p.len * r);
      }
      ctx.lineWidth = 1.6; ctx.strokeStyle = 'rgba(200,150,255,0.35)'; ctx.stroke();
      for (const p of this.polyps) if (p.pink) dot(ctx, p.x * r + Math.sin(t * 1.2 + p.off) * r * 0.08, -0.58 * r + b + p.len * r, 1.6, 'rgba(255,160,220,0.6)');

      // the float
      ctx.save();
      ctx.translate(0, -0.78 * r + b);
      ctx.rotate(-0.22 + sway);
      ctx.beginPath();
      ctx.moveTo(-1.0 * r, 0.04 * r);
      ctx.bezierCurveTo(-0.95 * r, -0.12 * r, -0.4 * r, -0.3 * r, 0.25 * r, -0.28 * r);
      ctx.bezierCurveTo(0.75 * r, -0.26 * r, 0.98 * r, -0.04 * r, 0.8 * r, 0.14 * r);
      ctx.bezierCurveTo(0.35 * r, 0.24 * r, -0.45 * r, 0.22 * r, -1.0 * r, 0.04 * r);
      const gr = ctx.createLinearGradient(-0.9 * r, 0, 0.9 * r, 0);
      gr.addColorStop(0, 'rgba(120,170,255,0.35)'); gr.addColorStop(0.6, 'rgba(170,140,255,0.32)'); gr.addColorStop(1, 'rgba(255,150,220,0.3)');
      ctx.shadowColor = 'rgba(170,150,255,0.7)'; ctx.shadowBlur = r * 0.25;
      ctx.fillStyle = gr; ctx.fill(); ctx.shadowBlur = 0;
      ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(220,220,255,0.6)'; ctx.stroke();
      skin(ctx, [-1 * r, -0.32 * r, 1 * r, 0.26 * r], t, { seed: 14, hue: 260, dot: '230,220,255', speck: 50, motes: 12, angle: 0.25 });
      // the crest (sail): a pleated, ruffled ridge that grows out of the top of the float
      const bez = (p0, p1, p2, p3, u) => {
        const q = 1 - u;
        return [q * q * q * p0[0] + 3 * q * q * u * p1[0] + 3 * q * u * u * p2[0] + u * u * u * p3[0], q * q * q * p0[1] + 3 * q * q * u * p1[1] + 3 * q * u * u * p2[1] + u * u * u * p3[1]];
      };
      const top = (s) => (s < 0.5
        ? bez([-1.0, 0.04], [-0.95, -0.12], [-0.4, -0.3], [0.25, -0.28], 0.4 + s * 1.2)
        : bez([0.25, -0.28], [0.75, -0.26], [0.98, -0.04], [0.8, 0.14], (s - 0.5) * 1.0)).map((v) => v * r);
      const base = [], edge = [];
      for (let i = 0; i <= 40; i++) {
        const s = i / 40, [x, y] = top(s);
        const h = Math.sin(Math.PI * s) ** 0.8 * 0.22 * r + Math.abs(Math.sin(s * 9 * Math.PI + t * 1.5)) * 0.035 * r * Math.sin(Math.PI * s);
        base.push([x, y + 0.02 * r]);
        edge.push([x + 0.03 * r * Math.sin(Math.PI * s), y - h]);
      }
      ctx.beginPath();
      base.forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p)));
      for (let i = edge.length - 1; i >= 0; i--) ctx.lineTo(...edge[i]);
      ctx.closePath();
      const cg = ctx.createLinearGradient(0, -0.6 * r, 0, -0.2 * r);
      cg.addColorStop(0, 'rgba(255,120,200,0.32)'); cg.addColorStop(1, 'rgba(190,140,255,0.1)');
      ctx.fillStyle = cg; ctx.fill();
      ctx.beginPath();
      for (let i = 2; i < 40; i += 3) { ctx.moveTo(...base[i]); ctx.lineTo(...edge[i]); } // pleats
      ctx.lineWidth = 0.6; ctx.strokeStyle = 'rgba(255,190,230,0.3)'; ctx.stroke();
      ctx.beginPath();
      edge.forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p)));
      ctx.lineWidth = 1.3; ctx.strokeStyle = 'rgba(255,150,215,0.85)'; ctx.stroke();
      // highlight
      ctx.beginPath(); ctx.ellipse(-0.2 * r, -0.12 * r, 0.35 * r, 0.06 * r, -0.1, 0, TAU);
      ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fill();
      ctx.restore();
    }

    anchors(t) {
      const r = this.r, b = this.bob(t);
      return [
        { x: 0.05 * r, y: -1.2 * r + b, label: 'CREST' },
        { x: 0.5 * r, y: -0.82 * r + b, label: 'PNEUMATOPHORE' },
        { x: -0.2 * r, y: -0.35 * r + b, label: 'GASTROZOOID' },
        { ...this.tentPt(this.long[1], 0.15, t), label: 'COIL' },
        { ...this.tentPt(this.long[5], 0.7, t), label: 'DACTYLOZOOID' },
        { x: 1.1 * r, y: -0.62 * r, label: 'SURFACE' },
      ];
    }
  }

  // Glass octopus: almost invisible, except the eyes, optic nerves and a bright digestive gland
  class GlassOctopus {
    constructor(r) {
      this.r = r; this.ph = rand(0, TAU);
      this.taxon = 'VITRELEDONELLA';
      this.box = [-1.25, -1.45, 1.2, 1.6];
      this.arms = Array.from({ length: 8 }, (_, i) => ({ a: -1.05 + (2.1 * i) / 7, len: rand(1.2, 1.4), off: rand(0, TAU) }));
    }

    open(t) { return 0.8 + 0.2 * Math.sin(t * 1.1 + this.ph); }

    armPt(a, k, t) {
      const r = this.r, ang = a.a * this.open(t) + Math.sin(t * 1.3 + a.off + k * 3) * 0.08;
      return { x: Math.sin(ang) * k * a.len * r, y: 0.15 * r + Math.cos(ang) * k * a.len * r };
    }

    draw(ctx, t) {
      const r = this.r;
      halo(ctx, 0, -0.4 * r, 1.8 * r, 'rgba(180,220,255,0.06)');
      ctx.lineCap = 'round';

      // a ghost of a body: faint outlines only
      const pts = this.arms.map((a) => Array.from({ length: 17 }, (_, i) => this.armPt(a, i / 16, t)));
      ctx.beginPath();
      ctx.moveTo(pts[0][0].x, pts[0][0].y);
      for (let i = 0; i <= 10; i++) ctx.lineTo(pts[0][i].x, pts[0][i].y);
      for (let a = 1; a < 8; a++) { const p0 = pts[a - 1][10], p1 = pts[a][10]; ctx.quadraticCurveTo((p0.x + p1.x) / 2 * 0.9, (p0.y + p1.y) / 2 * 0.92, p1.x, p1.y); }
      for (let i = 10; i >= 0; i--) ctx.lineTo(pts[7][i].x, pts[7][i].y);
      ctx.fillStyle = 'rgba(190,225,255,0.04)'; ctx.fill();
      ctx.lineWidth = 0.6; ctx.strokeStyle = 'rgba(200,230,255,0.22)'; ctx.stroke();
      for (const p of pts) {
        ctx.beginPath(); p.forEach((q, j) => (j ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)));
        ctx.lineWidth = 0.9; ctx.strokeStyle = 'rgba(200,230,255,0.25)'; ctx.stroke();
        for (let j = 2; j < 16; j += 2) dot(ctx, p[j].x, p[j].y, 0.7, 'rgba(220,240,255,0.25)');
      }
      ctx.beginPath(); ctx.ellipse(0, -0.55 * r, 0.48 * r, 0.75 * r * (1 + 0.03 * Math.sin(t * 1.6)), 0, 0, TAU);
      ctx.fillStyle = 'rgba(200,230,255,0.035)'; ctx.fill();
      ctx.shadowColor = 'rgba(200,230,255,0.5)'; ctx.shadowBlur = r * 0.1;
      ctx.lineWidth = 0.8; ctx.strokeStyle = 'rgba(210,235,255,0.3)'; ctx.stroke();
      skin(ctx, [-0.48 * r, -1.33 * r, 0.48 * r, 0.23 * r], t, { seed: 15, hue: 200, speck: 30, motes: 10, rim: 0.25, line: 'rgba(220,240,255,0.05)' });
      ctx.shadowBlur = 0;
      ctx.beginPath(); ctx.ellipse(0, 0.1 * r, 0.32 * r, 0.16 * r, 0, 0, TAU);
      ctx.lineWidth = 0.6; ctx.strokeStyle = 'rgba(210,235,255,0.2)'; ctx.stroke();

      // the parts that show: the spindle-shaped digestive gland
      ctx.beginPath();
      ctx.moveTo(0, -1.05 * r);
      ctx.quadraticCurveTo(0.12 * r, -0.65 * r, 0, -0.25 * r);
      ctx.quadraticCurveTo(-0.12 * r, -0.65 * r, 0, -1.05 * r);
      ctx.fillStyle = 'rgba(255,200,130,0.5)'; ctx.fill();
      halo(ctx, 0, -0.65 * r, 0.25 * r, 'rgba(255,190,120,0.25)');
      ctx.beginPath(); ctx.moveTo(0, -0.25 * r); ctx.quadraticCurveTo(0.05 * r, -0.05 * r, 0, 0.1 * r);
      ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(255,210,160,0.4)'; ctx.stroke();

      // long rectangular eyes and their optic nerves
      for (const side of [-1, 1]) {
        const ex = side * 0.3 * r, ey = 0.05 * r;
        ctx.beginPath(); ctx.moveTo(side * 0.05 * r, -0.05 * r); ctx.quadraticCurveTo(side * 0.15 * r, -0.12 * r, ex, ey - 0.05 * r);
        ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(220,240,255,0.4)'; ctx.stroke();
        ctx.save(); ctx.translate(ex, ey); ctx.rotate(side * 0.25);
        halo(ctx, 0, 0, 0.16 * r, 'rgba(160,220,255,0.3)');
        ctx.beginPath(); ctx.rect(-0.05 * r, -0.1 * r, 0.1 * r, 0.2 * r);
        ctx.fillStyle = 'rgba(40,70,120,0.3)'; ctx.fill();
        ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(210,240,255,0.8)'; ctx.stroke();
        dot(ctx, 0, 0.04 * r, 2, 'rgba(255,255,255,0.95)');
        ctx.restore();
      }
    }

    anchors(t) {
      const r = this.r;
      return [
        { x: 0, y: -0.7 * r, label: 'DIGESTIVE-GLAND' },
        { x: 0.3 * r, y: 0.05 * r, label: 'EYE' },
        { x: -0.15 * r, y: -0.1 * r, label: 'OPTIC-NERVE' },
        { x: -0.4 * r, y: -1.0 * r, label: 'MANTLE' },
        { ...this.armPt(this.arms[6], 0.9, t), label: 'ARM' },
        { ...this.armPt(this.arms[2], 0.55, t), label: 'SUCKER' },
      ];
    }
  }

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

  // Gulper eel: an enormous loose mouth on a whip-thin body ending in a glowing tail tip
  class GulperEel {
    constructor(r) {
      this.r = r; this.ph = rand(0, TAU);
      this.taxon = 'EURYPHARYNX';
      this.box = [-1.55, -0.7, 2.35, 1.15];
    }

    gape(t) { const c = (t * 0.25 + this.ph) % 1; return c < 0.6 ? 0.25 : 0.25 + 0.75 * Math.sin(((c - 0.6) / 0.4) * Math.PI); }

    bodyPt(k, t) {
      const r = this.r;
      return { x: (-0.35 + k * 2.5) * r, y: Math.sin(k * 7 - t * 2.4 + this.ph) * 0.18 * r * k + 0.05 * r };
    }

    draw(ctx, t) {
      const r = this.r, gp = this.gape(t);
      ctx.lineCap = 'round';

      // whip-thin body
      const pts = limb(ctx, (k) => this.bodyPt(k, t), 50, (k) => 0.1 * r * (1 - k) ** 1.4 + 0.8, (k) => `rgba(170,200,255,${0.55 - 0.25 * k})`);
      ctx.beginPath();
      for (let i = 2; i < 40; i += 2) { const n = normalAt(pts, i), w = 0.05 * r * (1 - i / 50); ctx.moveTo(pts[i].x + n.x * w, pts[i].y + n.y * w); ctx.lineTo(pts[i].x - n.x * w, pts[i].y - n.y * w); }
      ctx.lineWidth = 0.5; ctx.strokeStyle = 'rgba(170,200,255,0.15)'; ctx.stroke();
      for (let i = 4; i < 48; i += 3) { // lateral line organs pulsing toward the tail
        const n = normalAt(pts, i), a = 0.2 + 0.7 * Math.max(0, Math.sin(t * 3 - i * 0.3)) ** 2;
        dot(ctx, pts[i].x + n.x * 0.025 * r, pts[i].y + n.y * 0.025 * r, 0.9, `rgba(180,215,255,${a})`);
      }
      // glowing tail organ
      const tip = pts[pts.length - 1], tg = 0.6 + 0.4 * Math.sin(t * 3.1);
      halo(ctx, tip.x, tip.y, 0.25 * r, `rgba(255,90,140,${0.45 * tg})`);
      dot(ctx, tip.x, tip.y, 2.6, `rgba(255,200,220,${tg})`);

      // head and the huge mouth: a loose pouch that balloons open
      const hx = -0.4 * r, hy = 0.05 * r;
      const upper = { x: -1.3 * r, y: hy - (0.12 + 0.5 * gp) * r };
      const lower = { x: -1.42 * r, y: hy + (0.1 + 0.5 * gp) * r };
      ctx.beginPath();
      ctx.moveTo(hx, hy - 0.08 * r);
      ctx.quadraticCurveTo(-0.8 * r, upper.y - 0.1 * r * gp, upper.x, upper.y);
      ctx.quadraticCurveTo(-1.5 * r + 0.15 * r * gp, (upper.y + lower.y) / 2, lower.x, lower.y);
      ctx.bezierCurveTo(-1.2 * r, lower.y + (0.3 + 0.35 * gp) * r, -0.7 * r, lower.y + (0.25 + 0.3 * gp) * r, hx, hy + 0.1 * r);
      ctx.closePath();
      ctx.fillStyle = `rgba(110,140,220,${0.12 + 0.08 * gp})`; ctx.fill();
      ctx.shadowColor = 'rgba(150,190,255,0.6)'; ctx.shadowBlur = r * 0.1;
      ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(190,215,255,0.6)'; ctx.stroke();
      skin(ctx, [-1.55 * r, -0.7 * r, -0.35 * r, 1.1 * r], t, { seed: 18, hue: 230, speck: 40, motes: 10, angle: 0.3 });
      ctx.shadowBlur = 0;
      // jaw bones
      ctx.beginPath();
      ctx.moveTo(hx, hy - 0.05 * r); ctx.quadraticCurveTo(-0.85 * r, upper.y + 0.05 * r, upper.x, upper.y);
      ctx.moveTo(hx, hy + 0.06 * r); ctx.quadraticCurveTo(-0.85 * r, lower.y - 0.05 * r, lower.x, lower.y);
      ctx.lineWidth = 1.8; ctx.strokeStyle = 'rgba(220,235,255,0.5)'; ctx.stroke();
      // pouch folds
      ctx.beginPath();
      for (let i = 1; i < 5; i++) {
        const k = i / 5;
        ctx.moveTo(lerp(hx, upper.x, k), lerp(hy - 0.05 * r, upper.y, k) + 0.04 * r);
        ctx.quadraticCurveTo(lerp(hx, lower.x, k) - 0.1 * r * gp, (upper.y + lower.y) / 2 * k + hy * (1 - k), lerp(hx, lower.x, k), lerp(hy + 0.06 * r, lower.y, k) - 0.04 * r);
      }
      ctx.lineWidth = 0.5; ctx.strokeStyle = 'rgba(200,220,255,0.18)'; ctx.stroke();
      // tiny eye right at the snout
      dot(ctx, upper.x + 0.12 * r, upper.y + 0.06 * r, 2, 'rgba(255,255,255,0.9)');
      halo(ctx, upper.x + 0.12 * r, upper.y + 0.06 * r, 0.08 * r, 'rgba(170,220,255,0.35)');
    }

    anchors(t) {
      const r = this.r, gp = this.gape(t), b = this.bodyPt(0.5, t), tip = this.bodyPt(1, t);
      return [
        { x: -1.3 * r, y: 0.05 * r - (0.12 + 0.5 * gp) * r, label: 'UPPER-JAW' },
        { x: -1.42 * r, y: 0.05 * r + (0.1 + 0.5 * gp) * r, label: 'LOWER-JAW' },
        { x: -0.95 * r, y: 0.05 * r + (0.35 + 0.6 * gp) * r, label: 'POUCH' },
        { x: -1.18 * r, y: 0.11 * r - (0.12 + 0.5 * gp) * r, label: 'EYE' },
        { x: b.x, y: b.y, label: 'BODY' },
        { x: tip.x, y: tip.y, label: 'TAIL-ORGAN' },
      ];
    }
  }

  /* ================================================================
   * BATCH 4 — sea angel, blue dragon, chambered nautilus, cuttlefish,
   * manta ray, seahorse, lanternfish. Boxes are measured, then set.
   * ================================================================ */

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

  // Blue dragon: a small blue-and-silver sea slug floating upside down, fanned with finger-like cerata
  class BlueDragon {
    constructor(r) {
      this.r = r; this.ph = rand(0, TAU);
      this.taxon = 'GLAUCUS';
      this.box = [-1.2, -1.1, 1.45, 1.1];
      // three clusters a side, each a fan of fingers
      this.clusters = [];
      for (const side of [-1, 1]) for (const [x, n, len] of [[-0.55, 7, 0.55], [-0.15, 9, 0.7], [0.3, 11, 0.8]]) {
        this.clusters.push({ side, x, n, len, off: rand(0, TAU) });
      }
    }

    spine(k, t) { // k from 0 (head) to 1 (tail tip)
      const r = this.r;
      return { x: (-0.95 + k * 2.3) * r, y: Math.sin(k * 3 - t * 1.4 + this.ph) * 0.06 * r * k };
    }

    draw(ctx, t) {
      const r = this.r;
      halo(ctx, 0, 0, 1.7 * r, 'rgba(60,140,255,0.12)');
      ctx.lineCap = 'round';

      // cerata: fans of fingers, deep blue with pale tips
      for (const c of this.clusters) {
        const base = this.spine((c.x + 0.95) / 2.3, t);
        for (let i = 0; i < c.n; i++) {
          const spread = (i / (c.n - 1) - 0.5) * 2.1 + Math.sin(t * 1.5 + c.off + i * 0.4) * 0.07;
          const a = c.side * (Math.PI / 2 + spread * 0.9);
          const L = c.len * r * (0.6 + 0.4 * Math.sin((i / (c.n - 1)) * Math.PI));
          const root = { x: base.x, y: base.y + c.side * 0.14 * r };
          const tip = { x: root.x + Math.cos(a) * L, y: root.y + Math.sin(a) * L };
          ctx.beginPath(); ctx.moveTo(root.x, root.y);
          ctx.quadraticCurveTo(root.x + Math.cos(a) * L * 0.5 + Math.sin(t * 2 + i) * 0.03 * r, root.y + Math.sin(a) * L * 0.5, tip.x, tip.y);
          ctx.lineWidth = 2.4; ctx.strokeStyle = 'rgba(40,110,255,0.55)'; ctx.stroke();
          ctx.lineWidth = 0.8; ctx.strokeStyle = 'rgba(160,210,255,0.6)'; ctx.stroke();
          dot(ctx, tip.x, tip.y, 1.5, 'rgba(220,240,255,0.85)');
        }
      }

      // body: tapering from head to a long thin tail, with silver and blue bands
      const pts = Array.from({ length: 41 }, (_, i) => this.spine(i / 40, t));
      const w = (k) => r * (k < 0.12 ? 0.1 + k * 1.2 : 0.25 * (1 - (k - 0.12) / 0.88) ** 1.1 + 0.02);
      ctx.beginPath();
      pts.forEach((p, i) => ctx.lineTo(p.x, p.y - w(i / 40)));
      for (let i = 40; i >= 0; i--) ctx.lineTo(pts[i].x, pts[i].y + w(i / 40));
      ctx.closePath();
      const gr = ctx.createLinearGradient(0, -0.2 * r, 0, 0.2 * r);
      gr.addColorStop(0, 'rgba(70,140,255,0.5)'); gr.addColorStop(0.5, 'rgba(210,230,255,0.45)'); gr.addColorStop(1, 'rgba(70,140,255,0.5)');
      ctx.fillStyle = gr; ctx.fill();
      ctx.shadowColor = 'rgba(80,150,255,0.8)'; ctx.shadowBlur = r * 0.12;
      ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(170,215,255,0.7)'; ctx.stroke(); ctx.shadowBlur = 0;
      skin(ctx, [-1 * r, -0.4 * r, 1.4 * r, 0.4 * r], t, { seed: 22, hue: 215, dot: '200,225,255', speck: 40, motes: 6, angle: 1.57, gap: r * 0.05 });
      ctx.beginPath(); pts.slice(0, 36).forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
      ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(30,80,220,0.7)'; ctx.stroke(); // the dark foot stripe

      // head: two small rhinophores and oral tentacles
      const h = pts[0];
      for (const side of [-1, 1]) {
        ctx.beginPath(); ctx.moveTo(h.x + 0.05 * r, h.y + side * 0.06 * r); ctx.lineTo(h.x - 0.08 * r, h.y + side * 0.16 * r);
        ctx.moveTo(h.x, h.y + side * 0.03 * r); ctx.lineTo(h.x - 0.14 * r, h.y + side * 0.07 * r);
        ctx.lineWidth = 1.4; ctx.strokeStyle = 'rgba(160,210,255,0.7)'; ctx.stroke();
      }
    }

    anchors(t) {
      const r = this.r, s = (k) => this.spine(k, t);
      return [
        { x: s(0).x - 0.1 * r, y: s(0).y - 0.14 * r, label: 'RHINOPHORE' },
        { x: s(0.55).x, y: s(0.55).y - 0.8 * r, label: 'CERATA' },
        { ...s(0.3), label: 'FOOT' },
        { ...s(0.95), label: 'TAIL' },
        { x: s(0.1).x, y: s(0.1).y + 0.15 * r, label: 'HEAD' },
        { x: s(0.4).x, y: s(0.4).y + 0.7 * r, label: 'CNIDOSAC' },
      ];
    }
  }

  // Chambered nautilus: a striped spiral shell with a hooded head and a ring of small tentacles
  class Nautilus {
    constructor(r) {
      this.r = r; this.ph = rand(0, TAU);
      this.taxon = 'NAUTILUS';
      this.box = [-1.75, -0.6, 0.85, 1];
      this.end = TAU + Math.PI - 0.25; // the opening faces left, slightly down
      this.cirri = Array.from({ length: 34 }, (_, i) => ({ a: -0.75 + (1.5 * i) / 33, len: rand(0.45, 0.75), off: rand(0, TAU) }));
    }

    // logarithmic spiral: radius grows by k per turn
    spiral(th) { return 0.98 * this.r * Math.exp(0.18 * (th - this.end)); }

    draw(ctx, t) {
      const r = this.r, jet = Math.sin(t * 1.1 + this.ph), cx = 0.1 * r + jet * 0.04 * r, cy = jet * 0.03 * r;
      halo(ctx, cx, cy, 1.8 * r, 'rgba(255,190,140,0.08)');
      ctx.lineCap = 'round';

      // tentacles fanning out of the opening, to the left
      const op = { x: cx - 0.95 * r, y: cy + 0.25 * r };
      ctx.beginPath();
      for (const c of this.cirri) {
        const a = Math.PI + c.a + Math.sin(t * 1.4 + c.off) * 0.06, L = c.len * r;
        ctx.moveTo(op.x, op.y);
        ctx.quadraticCurveTo(op.x + Math.cos(a) * L * 0.5, op.y + Math.sin(a) * L * 0.5 + Math.sin(t * 2 + c.off) * 0.04 * r, op.x + Math.cos(a) * L, op.y + Math.sin(a) * L + 0.1 * r);
      }
      ctx.lineWidth = 0.9; ctx.strokeStyle = 'rgba(255,220,190,0.4)'; ctx.stroke();

      // shell: the outer whorl, drawn as a spiral band
      ctx.beginPath();
      for (let th = (this.end - TAU); th <= this.end; th += 0.05) { const rr = this.spiral(th); ctx.lineTo(cx + Math.cos(th) * rr, cy + Math.sin(th) * rr); }
      for (let th = this.end; th >= (this.end - TAU); th -= 0.05) { const rr = this.spiral(th - TAU); ctx.lineTo(cx + Math.cos(th) * rr, cy + Math.sin(th) * rr); }
      ctx.closePath();
      const gr = ctx.createRadialGradient(cx - 0.2 * r, cy - 0.3 * r, 0, cx, cy, r);
      gr.addColorStop(0, 'rgba(255,240,225,0.4)'); gr.addColorStop(1, 'rgba(230,190,160,0.15)');
      ctx.fillStyle = gr; ctx.fill();
      ctx.shadowColor = 'rgba(255,210,170,0.6)'; ctx.shadowBlur = r * 0.15;
      ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(255,230,210,0.6)'; ctx.stroke(); ctx.shadowBlur = 0;
      skin(ctx, [cx - r, cy - r, cx + r, cy + r], t, { seed: 23, hue: 30, span: 160, dot: '255,235,220', speck: 50, motes: 6, line: 'rgba(255,235,215,0.05)' });

      // tiger stripes curving out from the centre, on the upper half of the shell
      ctx.beginPath();
      for (let i = 0; i < 13; i++) {
        const th0 = (this.end - TAU + 0.3) + i * 0.26;
        if (Math.sin(th0) > 0.35) continue;
        for (let k = 0; k <= 10; k++) {
          const th = th0 + k * 0.035, f = k / 10, rr = lerp(this.spiral(th - TAU), this.spiral(th), f);
          k ? ctx.lineTo(cx + Math.cos(th) * rr, cy + Math.sin(th) * rr) : ctx.moveTo(cx + Math.cos(th) * rr, cy + Math.sin(th) * rr);
        }
      }
      ctx.lineWidth = 0.05 * r; ctx.strokeStyle = 'rgba(190,100,60,0.45)'; ctx.stroke();
      ctx.beginPath(); // fine growth lines following the spiral
      for (const f of [0.18, 0.36, 0.54, 0.72, 0.88]) {
        for (let th = this.end - TAU + 0.2; th <= this.end; th += 0.06) {
          const rr = lerp(this.spiral(th - TAU), this.spiral(th), f);
          th === this.end - TAU + 0.2 ? ctx.moveTo(cx + Math.cos(th) * rr, cy + Math.sin(th) * rr) : ctx.lineTo(cx + Math.cos(th) * rr, cy + Math.sin(th) * rr);
        }
      }
      ctx.lineWidth = 0.4; ctx.strokeStyle = 'rgba(255,235,215,0.16)'; ctx.stroke();
      // mother-of-pearl sheen inside the opening
      halo(ctx, cx - 0.85 * r, cy + 0.22 * r, 0.3 * r, `hsla(${(t * 30) % 360},80%,80%,0.18)`);

      // chambers seen through the shell: septa and the siphuncle, in scanner style
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const th = (this.end - TAU + 0.3) + i * 0.36;
        const a = this.spiral(th - TAU) * 0.98, b = this.spiral(th) * 0.95;
        ctx.moveTo(cx + Math.cos(th) * a, cy + Math.sin(th) * a);
        ctx.quadraticCurveTo(cx + Math.cos(th - 0.25) * (a + b) / 2, cy + Math.sin(th - 0.25) * (a + b) / 2, cx + Math.cos(th) * b, cy + Math.sin(th) * b);
      }
      ctx.lineWidth = 0.6; ctx.strokeStyle = 'rgba(255,235,215,0.25)'; ctx.stroke();
      ctx.beginPath();
      for (let th = (this.end - TAU + 0.3); th <= (this.end - 0.3); th += 0.05) { const rr = (this.spiral(th) + this.spiral(th - TAU)) / 2; ctx.lineTo(cx + Math.cos(th) * rr, cy + Math.sin(th) * rr); }
      ctx.lineWidth = 0.8; ctx.strokeStyle = 'rgba(255,200,160,0.3)'; ctx.stroke();
      dot(ctx, cx, cy, 0.04 * r, 'rgba(255,230,210,0.5)'); // umbilicus

      // hood and pinhole eye at the opening
      ctx.beginPath(); ctx.ellipse(op.x + 0.22 * r, op.y - 0.2 * r, 0.32 * r, 0.24 * r, -0.5, 0, TAU);
      ctx.fillStyle = 'rgba(255,200,170,0.22)'; ctx.fill();
      ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(255,220,195,0.55)'; ctx.stroke();
      ctx.beginPath(); ctx.arc(op.x + 0.08 * r, op.y - 0.02 * r, 0.07 * r, 0, TAU);
      ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(255,235,220,0.7)'; ctx.stroke();
      dot(ctx, op.x + 0.08 * r, op.y - 0.02 * r, 1.4, 'rgba(255,255,255,0.9)');
    }

    anchors(t) {
      const r = this.r, jet = Math.sin(t * 1.1 + this.ph), cx = 0.1 * r + jet * 0.04 * r, cy = jet * 0.03 * r;
      return [
        { x: cx + 0.2 * r, y: cy - 0.85 * r, label: 'SHELL' },
        { x: cx + 0.5 * r, y: cy + 0.3 * r, label: 'SEPTUM' },
        { x: cx - 0.3 * r, y: cy + 0.55 * r, label: 'SIPHUNCLE' },
        { x: cx, y: cy, label: 'UMBILICUS' },
        { x: cx - 0.75 * r, y: cy - 0.05 * r, label: 'HOOD' },
        { x: cx - 0.87 * r, y: cy + 0.22 * r, label: 'PINHOLE-EYE' },
        { x: cx - 1.5 * r, y: cy + 0.35 * r, label: 'CIRRI' },
      ];
    }
  }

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

  // Lanternfish: a small school of big-eyed fish, each dotted with rows of blue-green photophores
  class Lanternfish {
    constructor(r) {
      this.r = r; this.ph = rand(0, TAU);
      this.taxon = 'MYCTOPHIDAE';
      this.box = [-1.5, -1, 1.65, 1.05];
      // the lead fish first, then four behind it in loose formation
      this.school = [
        { x: -0.15, y: 0, s: 1, off: 0 },
        { x: 0.75, y: -0.7, s: 0.6, off: 1.3 },
        { x: 0.95, y: 0.45, s: 0.55, off: 2.1 },
        { x: -1.0, y: -0.75, s: 0.45, off: 3.4 },
        { x: -0.85, y: 0.8, s: 0.5, off: 4.2 },
      ];
    }

    fish(ctx, f, t) {
      const r = this.r * 0.75 * f.s, x0 = (f.x + Math.sin(t * 0.6 + f.off) * 0.06) * this.r, y0 = (f.y + Math.sin(t * 0.8 + f.off) * 0.05) * this.r;
      const wag = Math.sin(t * 3 + f.off) * 0.12, back = f.s < 1 ? 0.6 : 1;
      const Q = (x, y) => [x0 + x * r, y0 + (y + wag * Math.max(0, x - 0.2) * 0.5) * r];
      // tail
      ctx.beginPath(); ctx.moveTo(...Q(0.95, 0));
      ctx.lineTo(...Q(1.3, -0.25)); ctx.quadraticCurveTo(...Q(1.18, 0), ...Q(1.3, 0.25)); ctx.closePath();
      ctx.fillStyle = `rgba(140,190,255,${0.08 * back})`; ctx.fill();
      ctx.lineWidth = 0.9; ctx.strokeStyle = `rgba(180,215,255,${0.45 * back})`; ctx.stroke();
      // body: blunt head, tapering tail
      ctx.beginPath();
      ctx.moveTo(...Q(-0.95, 0));
      ctx.bezierCurveTo(...Q(-0.9, -0.32), ...Q(0.1, -0.33), ...Q(0.95, -0.06));
      ctx.lineTo(...Q(0.95, 0.06));
      ctx.bezierCurveTo(...Q(0.1, 0.3), ...Q(-0.85, 0.3), ...Q(-0.95, 0));
      ctx.fillStyle = `rgba(100,140,210,${0.2 * back})`; ctx.fill();
      ctx.shadowColor = 'rgba(140,200,255,0.6)'; ctx.shadowBlur = r * 0.1;
      ctx.lineWidth = 1; ctx.strokeStyle = `rgba(190,220,255,${0.6 * back})`; ctx.stroke(); ctx.shadowBlur = 0;
      skin(ctx, [x0 - 0.95 * r, y0 - 0.35 * r, x0 + 0.95 * r, y0 + 0.35 * r], t, { seed: 27 + f.off * 10, hue: 190, span: 90, dot: '200,230,255', speck: 18, motes: 3, rim: 0.5 * back, angle: 1.2, gap: r * 0.09 });
      // big eye
      const e = Q(-0.68, -0.06);
      halo(ctx, ...e, 0.16 * r, `rgba(150,220,255,${0.3 * back})`);
      ctx.beginPath(); ctx.arc(...e, 0.11 * r, 0, TAU);
      ctx.lineWidth = 1; ctx.strokeStyle = `rgba(220,240,255,${0.8 * back})`; ctx.stroke();
      dot(ctx, ...e, Math.max(1, 0.04 * r), `rgba(255,255,255,${0.9 * back})`);
      // rows of photophores along belly and flank, flickering in sequence
      for (const [row, yy] of [[0, 0.2], [1, 0.12], [2, 0.02]]) {
        for (let i = 0; i < 9; i++) {
          const x = -0.55 + i * 0.16 - row * 0.05;
          if (x > 0.85) continue;
          const a = 0.3 + 0.7 * Math.max(0, Math.sin(t * 3 - i * 0.6 + f.off + row)) ** 2;
          const p = Q(x, yy - (row === 2 ? 0.02 * i : 0));
          if (a > 0.7) halo(ctx, ...p, 0.07 * r, `rgba(60,255,200,${0.4 * a * back})`);
          dot(ctx, ...p, Math.max(0.8, 0.025 * r), `rgba(120,255,220,${a * back})`);
        }
      }
      return { eye: e, light: Q(0.1, 0.2), tail: Q(1.2, 0), body: Q(0.2, -0.15) };
    }

    draw(ctx, t) {
      halo(ctx, 0, 0, 1.8 * this.r, 'rgba(60,200,180,0.06)');
      for (let i = this.school.length - 1; i >= 0; i--) this.fish(ctx, this.school[i], t);
    }

    anchors(t) {
      const r = this.r, f = this.school[0], x0 = (f.x + Math.sin(t * 0.6) * 0.06) * r, y0 = (f.y + Math.sin(t * 0.8) * 0.05) * r, s = 0.75 * r;
      const f2 = this.school[1], x2 = (f2.x + Math.sin(t * 0.6 + f2.off) * 0.06) * r, y2 = (f2.y + Math.sin(t * 0.8 + f2.off) * 0.05) * r;
      return [
        { x: x0 - 0.68 * s, y: y0 - 0.06 * s, label: 'EYE' },
        { x: x0 + 0.1 * s, y: y0 + 0.2 * s, label: 'PHOTOPHORE' },
        { x: x0 + 1.2 * s, y: y0, label: 'CAUDAL-FIN' },
        { x: x0 + 0.2 * s, y: y0 - 0.15 * s, label: 'LATERAL-LINE' },
        { x: x2, y: y2, label: 'SCHOOL' },
        { x: x0 - 0.9 * s, y: y0, label: 'SNOUT' },
      ];
    }
  }

  const species = {
    medusa: Medusa, 'moon-jelly': MoonJelly, 'lions-mane': LionsMane, atolla: AtollaJelly, 'crystal-jelly': CrystalJelly,
    'giant-siphonophore': GiantSiphonophore, 'man-o-war': ManOWar,
    'comb-jelly': CombJelly, beroe: Beroe,
    squid: Squid, 'firefly-squid': FireflySquid, cuttlefish: Cuttlefish, 'vampire-squid': VampireSquid, 'dumbo-octopus': DumboOctopus, 'glass-octopus': GlassOctopus, nautilus: Nautilus,
    'sea-angel': SeaAngel, 'blue-dragon': BlueDragon,
    anglerfish: Anglerfish, viperfish: Viperfish, barreleye: Barreleye, 'gulper-eel': GulperEel, lanternfish: Lanternfish, seahorse: Seahorse, 'manta-ray': MantaRay,
  };

  /* ================================================================
   * <specimen-scan>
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

  class SpecimenScan extends HTMLElement {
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
      if (!Species) console.warn(`<specimen-scan>: no creature called "${name}". Try ${Object.keys(species).join(', ')}.`);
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
            if (!all.includes(w)) console.warn(`<specimen-scan>: ${name} has no part called "${w}". Try ${all.join(', ')}.`);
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

  // Script alternative to the tag: Specimen.add('#hero', { name: 'squid', color: '#6ff3ff' })
  function add(target, options = {}) {
    const parent = typeof target === 'string' ? document.querySelector(target) : target;
    if (!parent) throw new Error(`Specimen.add: nothing matches ${target}`);
    const el = document.createElement('specimen-scan');
    for (const [key, value] of Object.entries(options)) el.setAttribute(key, value);
    parent.append(el);
    return el;
  }

  window.Specimen = { version: '1.3.0', names: Object.keys(species), parts: partsOf, species, add, draw: { halo, dot } };
  customElements.define('specimen-scan', SpecimenScan);
})();
