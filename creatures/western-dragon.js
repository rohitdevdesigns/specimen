/*! Specimen creature: western-dragon. Part of Specimen (https://github.com/rohitdevdesigns/specimen), MIT License, Copyright (c) 2026 Rohit Kumar. Loaded by specimen-scan.js. */
(function (S) {
  if (!S) return;
  S.define('western-dragon', ({ TAU, rand, lerp, clamp, clamp01, halo, dot, limb, normalAt, frac, hash, skin }) => {
    // Western dragon: four legs and bat-like wings, scaled hide, back spines, horns, and fire
    // breathed in bursts. Side view, facing left. The body follows a spline through a spine.
    class WesternDragon {
      constructor(r) {
        this.r = r; this.ph = rand(0, TAU);
        this.taxon = 'WYRM';
        this.box = [-3.3, -2.9, 2.2, 1.85];
        this.embers = Array.from({ length: 26 }, (_, i) => ({ x: rand(-1.8, 2), f: rand(0, 1), s: rand(0.6, 1.6), off: rand(0, TAU) }));
      }

      // ---- skeleton ----
      // control points along the spine, head first; the neck bobs and the tail waves
      ctrl(t) {
        const b = Math.sin(t * 1.3 + this.ph) * 0.05, w = (i) => Math.sin(t * 1.1 + this.ph + i * 0.9) * 0.07 * i;
        return [
          [-1.6, -0.9 + b], [-1.25, -0.62 + b * 0.7], [-0.8, -0.3 + b * 0.3], [-0.25, -0.02], [0.3, 0.08],
          [0.82, 0.04], [1.3, 0.22 + w(1)], [1.72, 0.55 + w(2)], [1.92, 0.98 + w(3)], [1.78, 1.3 + w(3.5)],
        ];
      }

      // Catmull-Rom spline through the control points, N samples, in r units
      spine(t, N = 90) {
        const P = this.ctrl(t), out = [], segs = P.length - 1;
        for (let i = 0; i <= N; i++) {
          const u = (i / N) * segs, s = Math.min(segs - 1, Math.floor(u)), f = u - s;
          const p0 = P[Math.max(0, s - 1)], p1 = P[s], p2 = P[s + 1], p3 = P[Math.min(segs, s + 2)];
          const c = (a, b, c2, d) => 0.5 * (2 * b + (-a + c2) * f + (2 * a - 5 * b + 4 * c2 - d) * f * f + (-a + 3 * b - 3 * c2 + d) * f * f * f);
          out.push({ x: c(p0[0], p1[0], p2[0], p3[0]), y: c(p0[1], p1[1], p2[1], p3[1]) });
        }
        return out;
      }

      width(k) {
        if (k < 0.05) return lerp(0.03, 0.1, k / 0.05); // tucked under the back of the head
        if (k < 0.24) return lerp(0.1, 0.2, (k - 0.05) / 0.19);
        if (k < 0.58) return 0.2 + 0.13 * Math.sin((Math.PI * (k - 0.24)) / 0.34);
        return 0.2 * Math.max(0, 1 - (k - 0.58) / 0.42) ** 1.3 + 0.018;
      }

      // fire comes in bursts: 2.5 s out of every 9
      breath(t) { const c = (t + this.ph * 3) % 9; return c > 5.5 && c < 8 ? Math.sin(((c - 5.5) / 2.5) * Math.PI) : 0; }
      // the gland in the chest glows brighter in the seconds before a burst, then drains
      charge(t) { const c = (t + this.ph * 3) % 9; return c < 3.5 ? 0.15 : c < 5.5 ? 0.15 + 0.85 * ((c - 3.5) / 2) ** 2 : c < 7 ? 1 - (c - 5.5) / 1.5 * 0.85 : 0.15; }

      // head frame: origin at the first spine point, x forward along the neck
      headFrame(pts) {
        const p0 = pts[0], p1 = pts[3], dx = p0.x - p1.x, dy = p0.y - p1.y, l = Math.hypot(dx, dy) || 1;
        const d = { x: dx / l, y: dy / l }, n = { x: d.y, y: -d.x };
        if (n.y < 0) { n.x = -n.x; n.y = -n.y; } // local +y points down the screen
        const hs = 1.3; // head scale
        return { o: p0, d, n, at: (lx, ly) => ({ x: (p0.x + (d.x * lx + n.x * ly) * hs) * this.r, y: (p0.y + (d.y * lx + n.y * ly) * hs) * this.r }) };
      }

      // wing points relative to the shoulder, rotated and squashed by the wingbeat
      wing(t, scale = 1) {
        const ph = t * 1.9 + this.ph, a = Math.sin(ph) * 0.55 - 0.1, sy = 0.78 + 0.22 * Math.cos(ph);
        const raw = { E: [0.32, -0.48], W: [0.12, -1.2], F: [[0.55, -1.9], [1.1, -1.62], [1.5, -1.08], [1.6, -0.48]], B: [1.05, 0.12] };
        const tf = ([x, y]) => { const c = Math.cos(a), s = Math.sin(a); return [(x * c - y * s) * scale, (x * s + y * c) * sy * scale]; };
        return { E: tf(raw.E), W: tf(raw.W), F: raw.F.map(tf), B: tf(raw.B) };
      }

      // ---- drawing ----
      drawWing(ctx, t, shoulder, scale, alpha) {
        const r = this.r, w = this.wing(t, scale), P = ([x, y]) => [shoulder.x * r + x * r, shoulder.y * r + y * r];
        const S0 = [shoulder.x * r, shoulder.y * r], E = P(w.E), W = P(w.W), F = w.F.map(P), B = P(w.B);
        // membrane with a scalloped trailing edge
        ctx.beginPath();
        ctx.moveTo(...S0); ctx.lineTo(...E); ctx.lineTo(...W); ctx.lineTo(...F[0]);
        for (let i = 1; i < F.length; i++) {
          const m = [lerp(F[i - 1][0], F[i][0], 0.5), lerp(F[i - 1][1], F[i][1], 0.5)];
          ctx.quadraticCurveTo(lerp(m[0], W[0], 0.28), lerp(m[1], W[1], 0.28), ...F[i]);
        }
        const mb = [lerp(F[3][0], B[0], 0.5), lerp(F[3][1], B[1], 0.5)];
        ctx.quadraticCurveTo(lerp(mb[0], W[0], 0.25), lerp(mb[1], W[1], 0.25), ...B);
        ctx.closePath();
        const g = ctx.createLinearGradient(W[0], W[1], B[0], B[1]);
        g.addColorStop(0, `rgba(255,120,90,${0.2 * alpha})`); g.addColorStop(1, `rgba(170,40,60,${0.12 * alpha})`);
        ctx.fillStyle = g; ctx.fill();
        ctx.lineWidth = 1; ctx.strokeStyle = `rgba(255,170,140,${0.55 * alpha})`; ctx.stroke();
        if (alpha > 0.6) skin(ctx, [Math.min(S0[0], W[0], F[0][0]), Math.min(F[0][1], W[1]), Math.max(F[3][0], B[0]), Math.max(B[1], S0[1])], t,
          { seed: 41, hue: 15, span: 35, dot: '255,190,160', speck: 50, motes: 8, twinkle: 2, rim: 0.4, angle: 0.4, glow: 0.12 });
        // veins fanning out from the wrist through the membrane
        ctx.beginPath();
        for (let i = 0; i < F.length; i++) {
          const nx = i + 1 < F.length ? F[i + 1] : B, mid = [lerp(F[i][0], nx[0], 0.5), lerp(F[i][1], nx[1], 0.5)];
          ctx.moveTo(...W); ctx.quadraticCurveTo(lerp(W[0], mid[0], 0.5) + 4, lerp(W[1], mid[1], 0.5), lerp(W[0], mid[0], 0.85), lerp(W[1], mid[1], 0.85));
          for (let k = 0.3; k < 0.9; k += 0.2) { // small branches
            const bx = lerp(W[0], F[i][0], k), by = lerp(W[1], F[i][1], k);
            ctx.moveTo(bx, by); ctx.lineTo(lerp(bx, mid[0], 0.35), lerp(by, mid[1], 0.35));
          }
        }
        ctx.lineWidth = 0.6; ctx.strokeStyle = `rgba(255,160,130,${0.28 * alpha})`; ctx.stroke();
        // stretch lines: the membrane sags in arcs between the fingers
        ctx.beginPath();
        const rays = [[S0, E], ...F.map((f) => [W, f]), [W, B]];
        for (const k of [0.3, 0.5, 0.68, 0.84]) {
          for (let i = 1; i < rays.length; i++) {
            const [a0, a1] = rays[i - 1], [b0, b1] = rays[i];
            const p = [lerp(a0[0], a1[0], k), lerp(a0[1], a1[1], k)], q = [lerp(b0[0], b1[0], k), lerp(b0[1], b1[1], k)];
            const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
            ctx.moveTo(...p); ctx.quadraticCurveTo(lerp(m[0], W[0], -0.08), lerp(m[1], W[1], -0.08), ...q);
          }
        }
        ctx.lineWidth = 0.45; ctx.strokeStyle = `rgba(255,190,160,${0.2 * alpha})`; ctx.stroke();
        // a shimmer sweeping across the membrane as it beats
        const sk = frac(t * 0.35), sp = [lerp(W[0], B[0], sk), lerp(W[1], B[1], sk)];
        halo(ctx, ...sp, 0.35 * r * scale, `rgba(255,170,140,${0.12 * alpha})`);
        // arm and finger bones, with knuckle joints
        ctx.beginPath();
        ctx.moveTo(...S0); ctx.lineTo(...E); ctx.lineTo(...W);
        for (const f of F) { ctx.moveTo(...W); ctx.lineTo(...f); }
        ctx.lineWidth = 2.2; ctx.strokeStyle = `rgba(255,190,150,${0.6 * alpha})`; ctx.stroke();
        ctx.lineWidth = 0.8; ctx.strokeStyle = `rgba(255,235,210,${0.7 * alpha})`; ctx.stroke();
        for (const p of [E, W, ...F]) dot(ctx, ...p, 1.8, `rgba(255,220,180,${0.8 * alpha})`);
        for (const f of F) { const j = [lerp(W[0], f[0], 0.55), lerp(W[1], f[1], 0.55)]; dot(ctx, ...j, 1.2, `rgba(255,210,170,${0.6 * alpha})`); }
        for (const f of F) halo(ctx, ...f, 0.05 * r, `rgba(255,200,150,${0.4 * alpha})`); // glowing finger tips
        // spur on the elbow
        ctx.beginPath(); ctx.moveTo(...E); ctx.lineTo(E[0] - 0.06 * r, E[1] - 0.1 * r * scale);
        ctx.lineWidth = 1.4; ctx.strokeStyle = `rgba(255,235,210,${0.7 * alpha})`; ctx.stroke();
        // thumb claw at the wrist
        ctx.beginPath(); ctx.moveTo(...W); ctx.quadraticCurveTo(W[0] - 0.1 * r, W[1] - 0.02 * r, W[0] - 0.12 * r, W[1] + 0.07 * r);
        ctx.lineWidth = 1.6; ctx.strokeStyle = `rgba(255,240,220,${0.8 * alpha})`; ctx.stroke();
      }

      leg(ctx, t, hip, kind, alpha) {
        const r = this.r, sw = Math.sin(t * 1.3 + this.ph + (kind === 'hind' ? 1 : 0)) * 0.04;
        const H = [hip.x * r, hip.y * r];
        const K = kind === 'hind' ? [H[0] + (0.2 + sw) * r, H[1] + 0.32 * r] : [H[0] - (0.05 - sw) * r, H[1] + 0.28 * r];
        const A = kind === 'hind' ? [K[0] - 0.14 * r, K[1] + 0.26 * r] : [K[0] + 0.12 * r, K[1] + 0.2 * r];
        const thick = kind === 'hind' ? 0.15 : 0.1;
        limb(ctx, (k) => (k < 0.5 ? { x: lerp(H[0], K[0], k * 2), y: lerp(H[1], K[1], k * 2) } : { x: lerp(K[0], A[0], k * 2 - 1), y: lerp(K[1], A[1], k * 2 - 1) }),
          12, (k) => r * thick * (1 - k * 0.6) + 1, () => `rgba(255,130,100,${0.45 * alpha})`);
        ctx.beginPath(); ctx.moveTo(...H); ctx.lineTo(...K); ctx.lineTo(...A);
        ctx.lineWidth = 0.8; ctx.strokeStyle = `rgba(255,200,170,${0.5 * alpha})`; ctx.stroke();
        dot(ctx, ...K, 1.8, `rgba(255,210,170,${0.6 * alpha})`);
        // scale bands across the limb, and the curve of the thigh muscle
        ctx.beginPath();
        for (const [a, b, n0, w0] of [[H, K, 6, thick], [K, A, 5, thick * 0.55]]) {
          const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
          for (let j = 1; j < n0; j++) {
            const c = [lerp(a[0], b[0], j / n0), lerp(a[1], b[1], j / n0)], ww = r * w0 * 0.75 * (1 - (j / n0) * 0.3);
            ctx.moveTo(c[0] - nx * ww, c[1] - ny * ww); ctx.quadraticCurveTo(c[0] + dx / l * 3, c[1] + dy / l * 3, c[0] + nx * ww, c[1] + ny * ww);
          }
        }
        if (kind === 'hind') { ctx.moveTo(H[0] - 0.08 * r, H[1] - 0.04 * r); ctx.quadraticCurveTo(H[0] + 0.22 * r, H[1] + 0.02 * r, K[0] + 0.02 * r, K[1] - 0.02 * r); }
        ctx.lineWidth = 0.6; ctx.strokeStyle = `rgba(255,205,170,${0.3 * alpha})`; ctx.stroke();
        // dewclaw on the back of the ankle
        ctx.beginPath(); ctx.moveTo(A[0], A[1] - 0.04 * r); ctx.quadraticCurveTo(A[0] + 0.07 * r, A[1] - 0.05 * r, A[0] + 0.08 * r, A[1] + 0.01 * r);
        ctx.lineWidth = 1.1; ctx.strokeStyle = `rgba(255,235,210,${0.6 * alpha})`; ctx.stroke();
        // three talons curling forward and down
        ctx.beginPath();
        for (let i = 0; i < 3; i++) {
          const a = Math.PI * (0.62 + i * 0.12), L = 0.17 * r;
          const tip = [A[0] + Math.cos(a) * L, A[1] + Math.sin(a) * L];
          ctx.moveTo(...A); ctx.quadraticCurveTo(A[0] + Math.cos(a - 0.4) * L * 0.7, A[1] + Math.sin(a - 0.4) * L * 0.7, ...tip);
        }
        ctx.lineWidth = 1.5; ctx.strokeStyle = `rgba(255,240,220,${0.8 * alpha})`; ctx.stroke();
        for (let i = 0; i < 3; i++) { // knuckles and gleaming claw tips
          const a = Math.PI * (0.62 + i * 0.12), L = 0.17 * r;
          dot(ctx, A[0] + Math.cos(a - 0.3) * L * 0.45, A[1] + Math.sin(a - 0.3) * L * 0.45, 1.2, `rgba(255,220,180,${0.6 * alpha})`);
          dot(ctx, A[0] + Math.cos(a) * L, A[1] + Math.sin(a) * L, 1, `rgba(255,255,240,${0.9 * alpha})`);
        }
      }

      draw(ctx, t) {
        const r = this.r, pts = this.spine(t), N = pts.length - 1, br = this.breath(t);
        const P = (p) => [p.x * r, p.y * r];
        halo(ctx, -0.1 * r, -0.3 * r, 2.4 * r, 'rgba(255,90,60,0.1)');
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';

        // drifting embers in the air around it
        for (const e of this.embers) {
          const k = frac(e.f + t * 0.06 * e.s), y = 1.3 - k * 3.4, a = Math.sin(Math.PI * k) * (0.4 + 0.5 * Math.max(0, Math.sin(t * 3 + e.off)));
          dot(ctx, (e.x + Math.sin(t * 0.7 + e.off) * 0.08) * r, y * r, e.s, `rgba(255,170,90,${a})`);
        }

        const nrm = pts.map((_, i) => normalAt(pts, i)); // +normal points toward the belly
        const edge = (sgn, f = 1) => pts.map((p, i) => { const w = this.width(i / N) * f * sgn; return { x: p.x + nrm[i].x * w, y: p.y + nrm[i].y * w }; });
        const top = edge(-1), bot = edge(1);
        const shoulder = top[24], hipF = bot[23], hipH = bot[52];

        // far side first, dimmer: wing and legs
        this.drawWing(ctx, t + 0.12, { x: shoulder.x + 0.14, y: shoulder.y - 0.06 }, 1.02, 0.5);
        this.leg(ctx, t + 0.5, { x: hipF.x + 0.1, y: hipF.y - 0.06 }, 'fore', 0.5);
        this.leg(ctx, t + 0.5, { x: hipH.x + 0.12, y: hipH.y - 0.06 }, 'hind', 0.5);

        // body
        ctx.beginPath();
        top.forEach((p, i) => (i ? ctx.lineTo(...P(p)) : ctx.moveTo(...P(p))));
        for (let i = N; i >= 0; i--) ctx.lineTo(...P(bot[i]));
        ctx.closePath();
        const gb = ctx.createLinearGradient(0, -0.6 * r, 0, 0.5 * r);
        gb.addColorStop(0, 'rgba(190,50,60,0.34)'); gb.addColorStop(1, 'rgba(255,150,90,0.2)');
        ctx.fillStyle = gb; ctx.fill();
        ctx.shadowColor = 'rgba(255,120,80,0.7)'; ctx.shadowBlur = r * 0.12;
        ctx.lineWidth = 1.3; ctx.strokeStyle = 'rgba(255,180,140,0.7)'; ctx.stroke(); ctx.shadowBlur = 0;
        skin(ctx, [-1.7 * r, -1.0 * r, 2.05 * r, 1.4 * r], t, { seed: 40, hue: 10, span: 40, dot: '255,200,160', speck: 90, motes: 14, twinkle: 4, rim: 0.5, glow: 0.2, line: 'rgba(255,200,170,0.04)' });

        // scales: overlapping crescents laid along the body, facing the tail
        ctx.save();
        ctx.beginPath();
        top.forEach((p, i) => (i ? ctx.lineTo(...P(p)) : ctx.moveTo(...P(p))));
        for (let i = N; i >= 0; i--) ctx.lineTo(...P(bot[i]));
        ctx.clip();
        ctx.beginPath();
        for (let i = 4; i < N - 4; i += 2) {
          const p = pts[i], q = pts[i + 1], ang = Math.atan2(q.y - p.y, q.x - p.x), w = this.width(i / N);
          for (let j = -3; j <= 3; j++) {
            const o = (j / 3.6) * w + ((i / 2) % 2 ? w / 7.2 : 0), cx = (p.x + nrm[i].x * o) * r, cy = (p.y + nrm[i].y * o) * r, rad = Math.max(1.2, w * r * 0.25);
            ctx.moveTo(cx + Math.cos(ang - 1.2) * rad, cy + Math.sin(ang - 1.2) * rad);
            ctx.arc(cx, cy, rad, ang - 1.2, ang + 1.2);
          }
        }
        ctx.lineWidth = 0.6; ctx.strokeStyle = 'rgba(255,190,150,0.15)'; ctx.stroke();
        ctx.restore();

        // belly plates: pale bands across the underside from throat to tail
        ctx.beginPath();
        for (let i = 4; i < 76; i++) { const p = pts[i], w = this.width(i / N) * 0.42; const x = (p.x + nrm[i].x * w) * r, y = (p.y + nrm[i].y * w) * r; i === 4 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
        for (let i = 6; i < 76; i += 3) { const p = pts[i], w = this.width(i / N); ctx.moveTo((p.x + nrm[i].x * w * 0.42) * r, (p.y + nrm[i].y * w * 0.42) * r); ctx.lineTo((p.x + nrm[i].x * w * 0.97) * r, (p.y + nrm[i].y * w * 0.97) * r); }
        ctx.lineWidth = 0.9; ctx.strokeStyle = 'rgba(255,215,160,0.38)'; ctx.stroke();

        // ribs and shoulder muscle showing under the hide
        ctx.beginPath();
        for (let i = 22; i <= 50; i += 4) {
          const a = pts[i], n = nrm[i], w = this.width(i / N), sk = (pts[i + 2].x - pts[i - 2].x) * 0.6;
          ctx.moveTo((a.x - n.x * w * 0.7) * r, (a.y - n.y * w * 0.7) * r);
          ctx.quadraticCurveTo((a.x + sk) * r, a.y * r, (a.x + n.x * w * 0.4 + sk * 0.4) * r, (a.y + n.y * w * 0.4) * r);
        }
        { const a = pts[20], n = nrm[20], w = this.width(20 / N); // shoulder blade
          ctx.moveTo((a.x - n.x * w * 0.8) * r, (a.y - n.y * w * 0.8) * r);
          ctx.bezierCurveTo((pts[26].x - n.x * w * 0.2) * r, (pts[26].y - n.y * w * 0.2) * r, (pts[26].x + n.x * w * 0.6) * r, (pts[26].y + n.y * w * 0.6) * r, ...P(bot[22])); }
        ctx.lineWidth = 0.7; ctx.strokeStyle = 'rgba(255,200,160,0.2)'; ctx.stroke();

        // fire gland: a furnace in the chest feeding a glowing channel up the throat
        const ch = this.charge(t), gp = pts[27], gw = this.width(27 / N);
        const G = [(gp.x + nrm[27].x * gw * 0.35) * r, (gp.y + nrm[27].y * gw * 0.35) * r];
        halo(ctx, ...G, (0.22 + 0.12 * ch) * r, `rgba(255,150,50,${0.18 + 0.45 * ch})`);
        halo(ctx, ...G, 0.08 * r, `rgba(255,235,170,${0.3 + 0.6 * ch})`);
        ctx.beginPath();
        for (let i = 27; i >= 2; i--) { const w = this.width(i / N) * 0.38; const x = (pts[i].x + nrm[i].x * w) * r, y = (pts[i].y + nrm[i].y * w) * r; i === 27 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
        ctx.lineWidth = 2 + 2 * ch; ctx.strokeStyle = `rgba(255,140,50,${0.12 + 0.3 * ch})`; ctx.stroke();
        ctx.lineWidth = 0.8; ctx.strokeStyle = `rgba(255,230,160,${0.2 + 0.5 * ch})`; ctx.stroke();
        for (let j = 0; j < 4; j++) { // pulses running up toward the jaw
          const k = frac(t * (0.4 + ch) + j / 4), i = Math.round(27 - k * 25), w = this.width(i / N) * 0.38;
          dot(ctx, (pts[i].x + nrm[i].x * w) * r, (pts[i].y + nrm[i].y * w) * r, 1.4 + ch, `rgba(255,240,190,${(0.3 + 0.7 * ch) * Math.sin(Math.PI * k)})`);
        }

        // a row of glowing spots along the flank, a wave of light running head to tail
        for (let i = 8; i < N - 8; i += 3) {
          const k = i / N, w = this.width(k) * 0.08, a = 0.2 + 0.7 * Math.max(0, Math.sin(k * 22 - t * 3.5)) ** 3;
          const x = (pts[i].x + nrm[i].x * w) * r, y = (pts[i].y + nrm[i].y * w) * r;
          dot(ctx, x, y, 1 + this.width(k) * r * 0.035, `rgba(255,205,130,${a})`);
          if (a > 0.6) halo(ctx, x, y, 0.05 * r, `rgba(255,170,90,${(a - 0.6) * 0.8})`);
        }

        // spines down the back, shrinking toward the tail
        const tips = [];
        for (let i = 7; i < N - 6; i += 3) {
          const k = i / N, size = (0.16 * (1 - k * 0.75) + 0.03) * r, p = top[i], d = normalAt(pts, i);
          const tan = { x: pts[i + 1].x - pts[i - 1].x, y: pts[i + 1].y - pts[i - 1].y }, tl = Math.hypot(tan.x, tan.y) || 1;
          const b0 = P(top[i - 1]), b1 = P(top[i + 1]), tip = [p.x * r - d.x * size + (tan.x / tl) * size * 0.55, p.y * r - d.y * size + (tan.y / tl) * size * 0.55];
          ctx.beginPath(); ctx.moveTo(...b0); ctx.quadraticCurveTo((b0[0] + tip[0]) / 2 - d.x * 2, (b0[1] + tip[1]) / 2 - d.y * 2, ...tip); ctx.lineTo(...b1); ctx.closePath();
          ctx.fillStyle = 'rgba(255,190,110,0.28)'; ctx.fill();
          ctx.lineWidth = 0.9; ctx.strokeStyle = 'rgba(255,215,150,0.7)'; ctx.stroke();
          dot(ctx, ...tip, 1.2, `rgba(255,240,200,${0.4 + 0.5 * Math.max(0, Math.sin(t * 2 + i))})`);
          // ridges on each spine
          ctx.beginPath(); ctx.moveTo(...P(p)); ctx.lineTo(lerp(P(p)[0], tip[0], 0.75), lerp(P(p)[1], tip[1], 0.75));
          ctx.lineWidth = 0.5; ctx.strokeStyle = 'rgba(255,235,190,0.45)'; ctx.stroke();
          tips.push({ i, tip });
        }
        // a webbed sail joins the spines along the neck and shoulders
        const sail = tips.filter((q) => q.i <= 34);
        if (sail.length > 1) {
          ctx.beginPath();
          ctx.moveTo(...P(top[sail[0].i]));
          sail.forEach((q, j) => { if (j) { const pr = sail[j - 1].tip; ctx.quadraticCurveTo((pr[0] + q.tip[0]) / 2, (pr[1] + q.tip[1]) / 2 + 0.02 * r, ...q.tip); } else ctx.lineTo(...q.tip); });
          for (let i = sail[sail.length - 1].i; i >= sail[0].i; i--) ctx.lineTo(...P(top[i]));
          ctx.closePath();
          ctx.fillStyle = 'rgba(255,120,80,0.12)'; ctx.fill();
          ctx.lineWidth = 0.6; ctx.strokeStyle = 'rgba(255,200,160,0.3)'; ctx.stroke();
        }

        // barbs along the last part of the tail
        ctx.beginPath();
        for (let i = N - 22; i < N - 3; i += 3) {
          for (const sg of [-1, 1]) {
            const e = sg < 0 ? top[i] : bot[i], n = nrm[i], L = 0.06 * (1 - (i - (N - 22)) / 25);
            const tx = pts[i + 1].x - pts[i - 1].x, ty = pts[i + 1].y - pts[i - 1].y, tl = Math.hypot(tx, ty) || 1;
            ctx.moveTo(...P(e)); ctx.lineTo((e.x + n.x * L * sg + (tx / tl) * L) * r, (e.y + n.y * L * sg + (ty / tl) * L) * r);
          }
        }
        ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(255,215,160,0.55)'; ctx.stroke();

        // spade at the tip of the tail
        const tt = pts[N], tb = pts[N - 3], ta = Math.atan2(tt.y - tb.y, tt.x - tb.x), T = P(tt);
        ctx.beginPath();
        ctx.moveTo(...T);
        ctx.lineTo(T[0] + Math.cos(ta + 1.9) * 0.13 * r, T[1] + Math.sin(ta + 1.9) * 0.13 * r);
        ctx.lineTo(T[0] + Math.cos(ta) * 0.24 * r, T[1] + Math.sin(ta) * 0.24 * r);
        ctx.lineTo(T[0] + Math.cos(ta - 1.9) * 0.13 * r, T[1] + Math.sin(ta - 1.9) * 0.13 * r);
        ctx.closePath();
        ctx.fillStyle = 'rgba(255,140,100,0.3)'; ctx.fill();
        ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(255,210,170,0.7)'; ctx.stroke();
        ctx.beginPath();
        for (const da of [-1.1, -0.5, 0, 0.5, 1.1]) { ctx.moveTo(...T); ctx.lineTo(T[0] + Math.cos(ta + da) * 0.15 * r * (1 - Math.abs(da) * 0.35), T[1] + Math.sin(ta + da) * 0.15 * r * (1 - Math.abs(da) * 0.35)); }
        ctx.lineWidth = 0.5; ctx.strokeStyle = 'rgba(255,225,190,0.45)'; ctx.stroke();
        halo(ctx, T[0] + Math.cos(ta) * 0.08 * r, T[1] + Math.sin(ta) * 0.08 * r, 0.12 * r, 'rgba(255,150,90,0.25)');

        // near legs
        this.leg(ctx, t, hipF, 'fore', 1);
        this.leg(ctx, t, hipH, 'hind', 1);

        // head
        this.drawHead(ctx, t, pts, br);

        // near wing over the body, translucent so the body shows through
        this.drawWing(ctx, t, shoulder, 1.22, 1);

        // fire
        if (br > 0.01) this.drawFire(ctx, t, pts, br);
      }

      drawHead(ctx, t, pts, br) {
        const r = this.r, H = this.headFrame(pts), at = (x, y) => { const p = H.at(x, y); return [p.x, p.y]; };
        const jaw = 0.025 + 0.09 * br + 0.01 * Math.sin(t * 2);
        // horns swept back, with ridges
        for (const [ox, oy, L, thick] of [[-0.02, -0.12, 1, 2.6], [0.04, -0.1, 0.72, 2]]) {
          const pts2 = Array.from({ length: 13 }, (_, i) => { const k = i / 12; return at(ox - 0.48 * L * k, oy - 0.28 * L * Math.sin(k * 1.9)); });
          ctx.beginPath(); pts2.forEach((q, i) => (i ? ctx.lineTo(...q) : ctx.moveTo(...q)));
          ctx.lineWidth = thick * (r / 100) + 1.2; ctx.strokeStyle = 'rgba(255,225,180,0.55)'; ctx.stroke();
          ctx.lineWidth = 0.8; ctx.strokeStyle = 'rgba(255,245,225,0.8)'; ctx.stroke();
          for (let i = 2; i < 11; i += 2) dot(ctx, ...pts2[i], 0.9, 'rgba(255,240,215,0.6)');
        }
        // frill behind the jaw: a fan of spines webbed with membrane, flaring as the fire builds
        const fl = 0.85 + 0.25 * this.charge(t);
        const fan = [[-0.36, -0.02], [-0.38, 0.1], [-0.32, 0.22], [-0.2, 0.3]].map(([x, y]) => at(-0.08 + x * fl, 0.06 + y * fl));
        const fb = at(-0.06, 0.06);
        ctx.beginPath(); ctx.moveTo(...fb);
        fan.forEach((q, i) => { if (!i) ctx.lineTo(...q); else { const pq = fan[i - 1]; ctx.quadraticCurveTo(lerp(pq[0], q[0], 0.5) + (fb[0] - lerp(pq[0], q[0], 0.5)) * 0.25, lerp(pq[1], q[1], 0.5) + (fb[1] - lerp(pq[1], q[1], 0.5)) * 0.25, ...q); } });
        ctx.closePath();
        ctx.fillStyle = 'rgba(255,110,80,0.16)'; ctx.fill();
        ctx.lineWidth = 0.6; ctx.strokeStyle = 'rgba(255,190,150,0.35)'; ctx.stroke();
        ctx.beginPath(); for (const q of fan) { ctx.moveTo(...fb); ctx.lineTo(...q); }
        ctx.lineWidth = 1.1; ctx.strokeStyle = 'rgba(255,225,180,0.6)'; ctx.stroke();
        for (const q of fan) dot(ctx, ...q, 1.1, 'rgba(255,240,210,0.8)');
        // skull and jaws
        ctx.beginPath();
        ctx.moveTo(...at(-0.16, -0.12));
        ctx.quadraticCurveTo(...at(0.02, -0.2), ...at(0.14, -0.15));
        ctx.quadraticCurveTo(...at(0.36, -0.12), ...at(0.5, -0.06));
        ctx.quadraticCurveTo(...at(0.56, -0.02), ...at(0.5, 0.02));
        ctx.lineTo(...at(0.08, 0.04));
        ctx.lineTo(...at(0.44, 0.05 + jaw));
        ctx.quadraticCurveTo(...at(0.46, 0.1 + jaw), ...at(0.38, 0.12 + jaw));
        ctx.quadraticCurveTo(...at(0.12, 0.16), ...at(-0.06, 0.15));
        const g = ctx.createRadialGradient(...at(0.15, -0.05), 0, ...at(0.15, 0), 0.45 * r);
        g.addColorStop(0, 'rgba(255,130,100,0.36)'); g.addColorStop(1, 'rgba(180,40,60,0.18)');
        ctx.shadowColor = 'rgba(255,130,90,0.7)'; ctx.shadowBlur = r * 0.1;
        ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(255,190,150,0.75)'; ctx.stroke(); ctx.shadowBlur = 0;
        ctx.fillStyle = g; ctx.fill(); // the open back of the head blends into the neck
        // brow ridge, cheek spikes, jaw line
        ctx.beginPath();
        ctx.moveTo(...at(0.03, -0.15)); ctx.quadraticCurveTo(...at(0.14, -0.2), ...at(0.24, -0.13));
        for (let i = 0; i < 3; i++) { const b = at(-0.06 + i * 0.07, 0.13 - i * 0.01); ctx.moveTo(...b); ctx.lineTo(...at(-0.16 + i * 0.05, 0.22 - i * 0.02)); }
        ctx.moveTo(...at(0.1, 0.09)); ctx.quadraticCurveTo(...at(0.25, 0.12 + jaw * 0.6), ...at(0.4, 0.1 + jaw));
        ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(255,215,175,0.6)'; ctx.stroke();
        // rows of small scales over the skull and snout, and a pale lip line
        ctx.beginPath();
        for (let row = 0; row < 4; row++) for (let i = 0; i < 9 - row; i++) {
          const x = -0.08 + i * 0.06 + row * 0.04 + (row % 2) * 0.03, y = -0.13 + row * 0.04, c = at(x, y), rad = 0.016 * r * 1.3;
          const ang = Math.atan2(H.d.y, H.d.x);
          ctx.moveTo(c[0] + Math.cos(ang + Math.PI - 1.1) * rad, c[1] + Math.sin(ang + Math.PI - 1.1) * rad);
          ctx.arc(...c, rad, ang + Math.PI - 1.1, ang + Math.PI + 1.1);
        }
        ctx.lineWidth = 0.5; ctx.strokeStyle = 'rgba(255,210,180,0.3)'; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(...at(0.06, 0.025)); ctx.quadraticCurveTo(...at(0.3, 0.015), ...at(0.5, 0.0));
        ctx.lineWidth = 0.7; ctx.strokeStyle = 'rgba(255,230,200,0.4)'; ctx.stroke();
        // chin spikes
        ctx.beginPath();
        for (let i = 0; i < 3; i++) { const b = at(0.18 + i * 0.07, 0.12 + jaw * 0.9); ctx.moveTo(...b); ctx.lineTo(...at(0.15 + i * 0.07, 0.19 + jaw * 0.9 - i * 0.01)); }
        ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(255,225,185,0.55)'; ctx.stroke();
        // teeth, showing when the jaw opens
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const x = 0.16 + i * 0.055;
          ctx.moveTo(...at(x, 0.03)); ctx.lineTo(...at(x + 0.012, 0.03 + 0.035 + jaw * 0.2)); ctx.lineTo(...at(x + 0.025, 0.03));
          ctx.moveTo(...at(x + 0.01, 0.06 + jaw)); ctx.lineTo(...at(x + 0.022, 0.06 + jaw - 0.03)); ctx.lineTo(...at(x + 0.034, 0.06 + jaw));
        }
        ctx.fillStyle = 'rgba(255,245,230,0.7)'; ctx.fill();
        if (br > 0.05) halo(ctx, ...at(0.38, 0.06 + jaw / 2), 0.25 * r * br, `rgba(255,170,60,${0.5 * br})`); // glow inside the mouth
        // eye: gold, with a slit pupil
        const E = at(0.15, -0.08);
        halo(ctx, ...E, 0.12 * r, `rgba(255,200,80,${0.35 + 0.3 * this.charge(t)})`);
        ctx.beginPath(); ctx.ellipse(...E, 0.068 * r, 0.045 * r, Math.atan2(H.d.y, H.d.x), 0, TAU);
        ctx.lineWidth = 0.7; ctx.strokeStyle = 'rgba(255,220,170,0.5)'; ctx.stroke();
        ctx.beginPath(); ctx.ellipse(...E, 0.05 * r, 0.03 * r, Math.atan2(H.d.y, H.d.x), 0, TAU);
        ctx.fillStyle = 'rgba(255,210,90,0.75)'; ctx.fill();
        ctx.beginPath(); ctx.ellipse(...E, 0.008 * r + 0.6, 0.027 * r, Math.atan2(H.d.y, H.d.x), 0, TAU);
        ctx.fillStyle = 'rgba(40,10,0,0.9)'; ctx.globalCompositeOperation = 'source-over'; ctx.fill(); ctx.globalCompositeOperation = 'lighter';
        dot(ctx, E[0] - 0.012 * r, E[1] - 0.01 * r, 1, 'rgba(255,255,255,0.95)');
        // nostril, puffing smoke between bursts of fire
        const N = at(0.47, -0.05);
        dot(ctx, ...N, 1.4, 'rgba(255,200,160,0.7)');
        if (br < 0.05) for (let i = 0; i < 5; i++) {
          const k = frac(t * 0.35 + i / 5), sx = N[0] + H.d.x * k * 0.2 * r - k * 0.15 * r, sy = N[1] - k * 0.5 * r;
          halo(ctx, sx, sy, (0.03 + k * 0.1) * r, `rgba(200,190,200,${0.12 * Math.sin(Math.PI * k)})`);
        }
      }

      drawFire(ctx, t, pts, br) {
        const r = this.r, H = this.headFrame(pts), m = H.at(0.5, 0.06);
        const dir = { x: H.d.x * 0.7 + H.n.x * 0.72, y: H.d.y * 0.7 + H.n.y * 0.72 }; // forward and down
        halo(ctx, m.x, m.y, 0.35 * r * br, `rgba(255,190,80,${0.55 * br})`);
        // the plume: a tapered tongue of flame whose edges flicker, layered hot to cool
        const L0 = 0.95 * r * br, side = { x: -dir.y, y: dir.x };
        for (const [wMul, col] of [[1, '255,90,40,0.22'], [0.62, '255,160,60,0.3'], [0.3, '255,235,170,0.45']]) {
          ctx.beginPath();
          const edgeAt = (k, sgn) => {
            const w = Math.sin(Math.PI * Math.min(1, k * 1.15)) * 0.26 * r * br * wMul * (0.35 + k) + Math.sin(k * 19 - t * 22 + sgn) * 0.02 * r * k;
            return [m.x + dir.x * L0 * k + side.x * w * sgn, m.y + dir.y * L0 * k + side.y * w * sgn - k * k * 0.2 * r];
          };
          for (let i = 0; i <= 24; i++) ctx[i ? 'lineTo' : 'moveTo'](...edgeAt(i / 24, 1));
          for (let i = 24; i >= 0; i--) ctx.lineTo(...edgeAt(i / 24, -1));
          ctx.closePath();
          const lg = ctx.createLinearGradient(m.x, m.y, m.x + dir.x * L0, m.y + dir.y * L0);
          lg.addColorStop(0, `rgba(${col})`); lg.addColorStop(1, 'rgba(255,60,30,0)');
          ctx.fillStyle = lg; ctx.fill();
        }
        for (let i = 0; i < 90; i++) {
          const u = frac(hash(i, 3) + t * 1.7), spread = (hash(i, 8) - 0.5) * 0.55 * u + Math.sin(t * 9 + i) * 0.04 * u;
          const L = u * 0.85 * r * br;
          const x = m.x + dir.x * L + H.n.x * spread * r, y = m.y + dir.y * L + H.n.y * spread * r - u * u * 0.25 * r;
          const size = (0.05 + 0.1 * u) * r * (0.6 + 0.6 * hash(i, 5)), a = br * (1 - u) ** 1.2;
          const col = u < 0.15 ? `255,245,200` : u < 0.45 ? `255,${(200 - u * 150) | 0},70` : `255,${(110 - u * 60) | 0},50`;
          halo(ctx, x, y, size, `rgba(${col},${0.7 * a})`);
          if (u < 0.5) dot(ctx, x, y, 1.1, `rgba(255,250,220,${a})`);
        }
        for (let i = 0; i < 24; i++) { // sparks thrown up out of the flame
          const u = frac(hash(i, 13) + t * 0.9), L = (0.2 + u * 0.75) * r * br;
          dot(ctx, m.x + dir.x * L + (hash(i, 14) - 0.5) * 0.4 * r, m.y + dir.y * L - u * 0.5 * r, 1.1, `rgba(255,210,120,${br * (1 - u)})`);
        }
      }

      anchors(t) {
        const r = this.r, pts = this.spine(t), N = pts.length - 1, H = this.headFrame(pts);
        const nr = (i) => normalAt(pts, i), at = (i, f) => { const n = nr(i), w = this.width(i / N) * f; return { x: (pts[i].x + n.x * w) * r, y: (pts[i].y + n.y * w) * r }; };
        const sh = at(24, -1), wg = this.wing(t, 1.22), WP = (p) => ({ x: sh.x + p[0] * r, y: sh.y + p[1] * r });
        return [
          { ...H.at(-0.3, -0.25), label: 'HORN' },
          { ...H.at(0.15, -0.08), label: 'EYE' },
          { ...H.at(0.47, -0.05), label: 'NOSTRIL' },
          { ...H.at(0.42, 0.08), label: 'FIRE-GLAND' },
          { ...WP([lerp(wg.W[0], wg.F[2][0], 0.5), lerp(wg.W[1], wg.F[2][1], 0.5) + 0.15]), label: 'WING-MEMBRANE' },
          { ...WP(wg.F[0]), label: 'WING-FINGER' },
          { ...WP(wg.W), label: 'THUMB-CLAW' },
          { ...at(40, -1.25), label: 'DORSAL-SPINE' },
          { ...at(35, 0.7), label: 'BELLY-PLATES' },
          { x: at(23, 1).x - 0.05 * r, y: at(23, 1).y + 0.5 * r, label: 'TALON' },
          { x: pts[N].x * r, y: pts[N].y * r, label: 'TAIL-SPADE' },
        ];
      }
    }

    return WesternDragon;
  });
})(typeof window !== 'undefined' ? window.Specimen : null);
