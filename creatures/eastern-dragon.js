/*! Specimen creature: eastern-dragon. Part of Specimen (https://github.com/rohitdevdesigns/specimen), MIT License, Copyright (c) 2026 Rohit Kumar. Loaded by specimen-scan.js. */
(function (S) {
  if (!S) return;
  S.define('eastern-dragon', ({ TAU, rand, lerp, clamp, clamp01, halo, dot, limb, normalAt, frac, hash, skin }) => {
    // Eastern dragon (lóng): a long wingless serpent that swims through cloud in waves,
    // with antlers, whiskers, a flowing mane, four clawed legs, and the glowing pearl it chases.
    class EasternDragon {
      constructor(r) {
        this.r = r; this.ph = rand(0, TAU);
        this.taxon = 'LONG';
        this.box = [-2.65, -1.45, 2.25, 1.35];
        this.clouds = [[-1.3, 0.95, 0.9], [0.55, -1.0, 1.1], [1.65, 0.75, 0.8], [-0.3, 0.05, 0.6]].map(([x, y, s], i) => ({ x, y, s, off: i * 1.7 }));
      }

      // the body is a travelling wave, calmer near the head
      spine(t, N = 110) {
        const out = [];
        for (let i = 0; i <= N; i++) {
          const k = i / N, calm = 0.45 + 0.55 * Math.min(1, k * 2.5);
          out.push({
            x: -1.5 + k * 3.35,
            y: (Math.sin(k * TAU * 1.25 - t * 1.1 + this.ph) * 0.5 + Math.sin(k * TAU * 0.45 + t * 0.4) * 0.12) * calm - 0.05,
          });
        }
        return out;
      }

      width(k) {
        if (k < 0.04) return lerp(0.03, 0.1, k / 0.04); // tucked under the back of the head
        if (k < 0.12) return lerp(0.1, 0.15, (k - 0.04) / 0.08);
        if (k < 0.72) return 0.15;
        return 0.15 * Math.max(0, 1 - (k - 0.72) / 0.28) ** 0.9 + 0.02;
      }

      headFrame(pts) {
        const p0 = pts[0], p1 = pts[4], dx = p0.x - p1.x, dy = p0.y - p1.y, l = Math.hypot(dx, dy) || 1;
        const d = { x: dx / l, y: dy / l }, n = { x: d.y, y: -d.x };
        if (n.y < 0) { n.x = -n.x; n.y = -n.y; }
        const hs = 1.4; // head scale
        return { d, n, at: (lx, ly) => ({ x: (p0.x + (d.x * lx + n.x * ly) * hs) * this.r, y: (p0.y + (d.y * lx + n.y * ly) * hs) * this.r }) };
      }

      pearl(t, pts) {
        const H = this.headFrame(pts), c = H.at(0.38, -0.36);
        return { x: c.x + Math.sin(t * 1.3) * 0.05 * this.r, y: c.y + Math.cos(t * 1.1) * 0.05 * this.r };
      }

      cloud(ctx, c, t) {
        const r = this.r, x = (c.x + Math.sin(t * 0.15 + c.off) * 0.1) * r, y = c.y * r, s = c.s * r * 0.3;
        ctx.beginPath();
        // a row of curls, each a spiral turning into the next: the classic cloud scroll
        for (let j = 0; j < 3; j++) {
          const cx = x + (j - 1) * s * 1.1, cy = y + (j === 1 ? -s * 0.35 : 0), R = s * (j === 1 ? 0.75 : 0.55);
          for (let a = 0; a <= TAU * 1.4; a += 0.15) {
            const rr = R * (1 - a / (TAU * 1.6));
            const px = cx + Math.cos(a + Math.PI) * rr, py = cy + Math.sin(a + Math.PI) * rr;
            a === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
          }
        }
        ctx.moveTo(x - s * 1.9, y + s * 0.55); ctx.quadraticCurveTo(x, y + s * 0.75, x + s * 1.9, y + s * 0.55);
        ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(190,235,255,0.22)'; ctx.stroke();
        halo(ctx, x, y, s * 1.6, 'rgba(160,220,255,0.05)');
      }

      draw(ctx, t) {
        const r = this.r, pts = this.spine(t), N = pts.length - 1, P = (p) => [p.x * r, p.y * r];
        halo(ctx, 0, 0, 2.4 * r, 'rgba(60,220,180,0.08)');
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        for (const c of this.clouds) this.cloud(ctx, c, t);

        const nrm = pts.map((_, i) => normalAt(pts, i));
        const edge = (sgn, f = 1) => pts.map((p, i) => { const w = this.width(i / N) * f * sgn; return { x: p.x + nrm[i].x * w, y: p.y + nrm[i].y * w }; });
        const top = edge(-1), bot = edge(1);

        // legs: two pairs, each with five claws and flame-like tufts at the elbow
        const legs = [[18, 0], [28, 1.4], [66, 2.6], [76, 3.9]];
        for (const [i, off] of legs) this.leg(ctx, t, bot[i], pts, i, off, i === 28 || i === 76 ? 0.5 : 1);

        // mane: hair streaming back from the spine
        ctx.beginPath();
        for (let i = 3; i < N - 8; i += 2) {
          const k = i / N, base = top[i], n = nrm[i];
          const tx = pts[i + 1].x - pts[i - 1].x, ty = pts[i + 1].y - pts[i - 1].y, tl = Math.hypot(tx, ty) || 1;
          const len = (0.2 * (1 - k * 0.6) + 0.05) * (0.8 + 0.4 * hash(i, 61)), sway = Math.sin(t * 2.2 + i * 0.5) * 0.04;
          const tip = { x: base.x - n.x * len * 0.85 + (tx / tl) * len * 0.9 + sway, y: base.y - n.y * len * 0.85 + (ty / tl) * len * 0.9 };
          ctx.moveTo(...P(base));
          ctx.quadraticCurveTo((base.x - n.x * len * 0.7) * r, (base.y - n.y * len * 0.7) * r, ...P(tip));
        }
        ctx.lineWidth = 1.1; ctx.strokeStyle = 'rgba(255,210,130,0.42)'; ctx.stroke();
        ctx.lineWidth = 0.5; ctx.strokeStyle = 'rgba(255,240,200,0.4)'; ctx.stroke();
        // longer wavy locks between them, catching the light at the tips
        ctx.beginPath();
        const lockTips = [];
        for (let i = 4; i < N * 0.62; i += 4) {
          const k = i / N, base = top[i], n = nrm[i];
          const tx = pts[i + 1].x - pts[i - 1].x, ty = pts[i + 1].y - pts[i - 1].y, tl = Math.hypot(tx, ty) || 1;
          const len = 0.34 * (1 - k * 0.8) + 0.08;
          ctx.moveTo(...P(base));
          let q = null;
          for (let j = 1; j <= 8; j++) {
            const f = j / 8, wv = Math.sin(f * 5 - t * 3 + i * 0.4) * 0.03 * f;
            q = { x: base.x - n.x * (len * 0.6 * f + wv) + (tx / tl) * len * f, y: base.y - n.y * (len * 0.6 * f + wv) + (ty / tl) * len * f };
            ctx.lineTo(...P(q));
          }
          lockTips.push(q);
        }
        ctx.lineWidth = 0.8; ctx.strokeStyle = 'rgba(120,255,200,0.35)'; ctx.stroke();
        for (const q of lockTips) dot(ctx, ...P(q), 1, 'rgba(220,255,240,0.7)');

        // body
        ctx.beginPath();
        top.forEach((p, i) => (i ? ctx.lineTo(...P(p)) : ctx.moveTo(...P(p))));
        for (let i = N; i >= 0; i--) ctx.lineTo(...P(bot[i]));
        ctx.closePath();
        const gb = ctx.createLinearGradient(-2 * r, 0, 2 * r, 0);
        gb.addColorStop(0, 'rgba(70,220,180,0.3)'); gb.addColorStop(1, 'rgba(60,160,220,0.24)');
        ctx.fillStyle = gb; ctx.fill();
        ctx.shadowColor = 'rgba(90,240,200,0.7)'; ctx.shadowBlur = r * 0.12;
        ctx.lineWidth = 1.3; ctx.strokeStyle = 'rgba(160,255,220,0.7)'; ctx.stroke(); ctx.shadowBlur = 0;
        skin(ctx, [-1.9 * r, -0.8 * r, 1.9 * r, 0.75 * r], t, { seed: 50, hue: 160, span: 60, dot: '190,255,230', speck: 90, motes: 12, twinkle: 5, rim: 0.5, glow: 0.18, line: 'rgba(190,255,230,0.03)' });

        // scales: large luminous-edged crescents in rows along the body
        ctx.save();
        ctx.beginPath();
        top.forEach((p, i) => (i ? ctx.lineTo(...P(p)) : ctx.moveTo(...P(p))));
        for (let i = N; i >= 0; i--) ctx.lineTo(...P(bot[i]));
        ctx.clip();
        ctx.beginPath();
        for (let i = 4; i < N - 3; i += 2) {
          const p = pts[i], q = pts[i + 1], ang = Math.atan2(q.y - p.y, q.x - p.x), w = this.width(i / N);
          for (let j = -2; j <= 1; j++) {
            const o = (j / 2.4) * w + ((i / 2) % 2 ? w / 4.8 : 0), cx = (p.x + nrm[i].x * o) * r, cy = (p.y + nrm[i].y * o) * r, rad = Math.max(1.4, w * r * 0.34);
            ctx.moveTo(cx + Math.cos(ang - 1.3) * rad, cy + Math.sin(ang - 1.3) * rad);
            ctx.arc(cx, cy, rad, ang - 1.3, ang + 1.3);
          }
        }
        ctx.lineWidth = 0.7; ctx.strokeStyle = 'rgba(180,255,225,0.2)'; ctx.stroke();
        // a gleam of light rolls down the body, lighting each scale it passes
        const gl = frac(t * 0.18 + this.ph);
        for (let i = 4; i < N - 3; i += 2) {
          const k = i / N, hit = Math.max(0, 1 - Math.abs(k - gl) / 0.07);
          const p = pts[i], q = pts[i + 1], ang = Math.atan2(q.y - p.y, q.x - p.x), w = this.width(k);
          for (let j = -2; j <= 1; j++) {
            const o = (j / 2.4) * w + ((i / 2) % 2 ? w / 4.8 : 0), cx = (p.x + nrm[i].x * o) * r, cy = (p.y + nrm[i].y * o) * r, rad = Math.max(1.4, w * r * 0.34);
            dot(ctx, cx - Math.cos(ang) * rad * 0.45, cy - Math.sin(ang) * rad * 0.45, 0.7, `rgba(200,255,235,${0.16 + 0.6 * hit})`);
            if (hit > 0.05) { ctx.beginPath(); ctx.arc(cx, cy, rad, ang - 1.3, ang + 1.3); ctx.lineWidth = 1; ctx.strokeStyle = `rgba(230,255,245,${0.6 * hit})`; ctx.stroke(); }
          }
        }
        ctx.restore();

        // golden belly band with segment lines
        ctx.beginPath();
        for (let i = 3; i < N - 4; i++) { const w = this.width(i / N) * 0.45; const x = (pts[i].x + nrm[i].x * w) * r, y = (pts[i].y + nrm[i].y * w) * r; i === 3 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
        for (let i = N - 5; i >= 3; i--) { const w = this.width(i / N) * 0.96; ctx.lineTo((pts[i].x + nrm[i].x * w) * r, (pts[i].y + nrm[i].y * w) * r); }
        ctx.closePath();
        ctx.fillStyle = 'rgba(255,220,140,0.14)'; ctx.fill();
        ctx.beginPath();
        for (let i = 5; i < N - 5; i += 3) { const w = this.width(i / N); ctx.moveTo((pts[i].x + nrm[i].x * w * 0.45) * r, (pts[i].y + nrm[i].y * w * 0.45) * r); ctx.lineTo((pts[i].x + nrm[i].x * w * 0.96) * r, (pts[i].y + nrm[i].y * w * 0.96) * r); }
        ctx.lineWidth = 0.8; ctx.strokeStyle = 'rgba(255,225,160,0.4)'; ctx.stroke();

        // dorsal ridge: spikes webbed into a low rippling fin
        const fin = [];
        ctx.beginPath();
        for (let i = 6; i < N - 6; i += 4) {
          const b = top[i], n = nrm[i], s = 0.065 * (1 - i / N * 0.6) * (1 + 0.15 * Math.sin(t * 3 - i * 0.3));
          const tip = { x: b.x - n.x * s, y: b.y - n.y * s };
          ctx.moveTo(...P(top[i - 1])); ctx.lineTo(...P(tip)); ctx.lineTo(...P(top[i + 1]));
          fin.push(tip);
        }
        ctx.lineWidth = 0.9; ctx.strokeStyle = 'rgba(200,255,235,0.55)'; ctx.stroke();
        ctx.beginPath();
        fin.forEach((q, j) => (j ? ctx.lineTo(...P(q)) : ctx.moveTo(...P(q))));
        ctx.lineWidth = 0.5; ctx.strokeStyle = 'rgba(200,255,235,0.3)'; ctx.stroke();
        for (const q of fin) dot(ctx, ...P(q), 0.9, 'rgba(230,255,245,0.7)');

        // lateral line: a row of pale lights along the flank, pulsing in a slow wave
        for (let i = 6; i < N - 6; i += 3) {
          const k = i / N, w = this.width(k) * 0.15, a = 0.2 + 0.75 * Math.max(0, Math.sin(k * 18 + t * 2.4)) ** 4;
          const x = (pts[i].x + nrm[i].x * w) * r, y = (pts[i].y + nrm[i].y * w) * r;
          dot(ctx, x, y, 1.1, `rgba(255,240,180,${a})`);
          if (a > 0.6) halo(ctx, x, y, 0.045 * r, `rgba(255,230,150,${(a - 0.6) * 0.9})`);
        }

        // tail ending in a flame-shaped tuft
        const tt = pts[N], tb = pts[N - 4], ta = Math.atan2(tt.y - tb.y, tt.x - tb.x), T = P(tt);
        ctx.beginPath();
        for (let j = -3; j <= 3; j++) {
          const a = ta + j * 0.28 + Math.sin(t * 2.5 + j) * 0.08, L = (0.32 - Math.abs(j) * 0.05) * r;
          ctx.moveTo(...T); ctx.quadraticCurveTo(T[0] + Math.cos(a) * L * 0.6, T[1] + Math.sin(a) * L * 0.6 - 0.05 * r, T[0] + Math.cos(a) * L, T[1] + Math.sin(a) * L);
        }
        ctx.lineWidth = 1.3; ctx.strokeStyle = 'rgba(255,210,130,0.5)'; ctx.stroke();
        ctx.beginPath();
        for (let j = -5; j <= 5; j++) {
          const a = ta + j * 0.16 + Math.sin(t * 3 + j * 1.3) * 0.1, L = (0.24 - Math.abs(j) * 0.02) * r;
          ctx.moveTo(...T); ctx.quadraticCurveTo(T[0] + Math.cos(a + 0.2) * L * 0.5, T[1] + Math.sin(a + 0.2) * L * 0.5, T[0] + Math.cos(a) * L, T[1] + Math.sin(a) * L);
        }
        ctx.lineWidth = 0.6; ctx.strokeStyle = 'rgba(140,255,210,0.5)'; ctx.stroke();
        halo(ctx, T[0] + Math.cos(ta) * 0.1 * r, T[1] + Math.sin(ta) * 0.1 * r, 0.16 * r, 'rgba(255,210,120,0.2)');

        // wisps of cloud wrapped around the body, so it seems to swim in and out of them
        for (const [i, sc] of [[50, 1], [92, 0.8]]) {
          const c = pts[i], x = c.x * r, y = (c.y + 0.08) * r, s2 = 0.18 * r * sc;
          ctx.beginPath();
          for (let j = 0; j < 2; j++) {
            const cx = x + (j - 0.5) * s2 * 1.3, R = s2 * (0.7 - j * 0.15);
            for (let a = 0; a <= TAU * 1.3; a += 0.18) { const rr = R * (1 - a / (TAU * 1.5)); const px = cx + Math.cos(a + Math.PI + t * 0.3) * rr, py = y + Math.sin(a + Math.PI + t * 0.3) * rr * 0.7; a === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py); }
          }
          ctx.moveTo(x - s2 * 2, y + s2 * 0.45); ctx.quadraticCurveTo(x, y + s2 * 0.7, x + s2 * 2.2, y + s2 * 0.4);
          ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(200,240,255,0.32)'; ctx.stroke();
          halo(ctx, x, y, s2 * 1.6, 'rgba(180,230,255,0.08)');
        }

        this.drawHead(ctx, t, pts);
        this.drawPearl(ctx, t, pts);
      }

      leg(ctx, t, hip, pts, i, off, alpha) {
        const r = this.r, step = Math.sin(t * 1.6 + off) * 0.08, n = normalAt(pts, i);
        const H = [hip.x * r, hip.y * r];
        const K = [H[0] + (n.x * 0.22 + 0.1 + step) * r, H[1] + (n.y * 0.22) * r];
        const A = [K[0] - (0.08 - step) * r, K[1] + 0.19 * r];
        limb(ctx, (k) => (k < 0.5 ? { x: lerp(H[0], K[0], k * 2), y: lerp(H[1], K[1], k * 2) } : { x: lerp(K[0], A[0], k * 2 - 1), y: lerp(K[1], A[1], k * 2 - 1) }),
          10, (k) => r * 0.085 * (1 - k * 0.5) + 1, () => `rgba(120,240,200,${0.45 * alpha})`);
        // elbow tuft
        ctx.beginPath();
        for (let j = 0; j < 3; j++) { ctx.moveTo(...K); ctx.quadraticCurveTo(K[0] + 0.06 * r, K[1] - 0.02 * r, K[0] + (0.12 + j * 0.03) * r, K[1] + (j - 1) * 0.04 * r + Math.sin(t * 3 + j + off) * 0.01 * r); }
        ctx.lineWidth = 0.9; ctx.strokeStyle = `rgba(255,215,140,${0.5 * alpha})`; ctx.stroke();
        // five claws, spread like a hand
        ctx.beginPath();
        for (let j = 0; j < 5; j++) {
          const a = Math.PI * (0.25 + j * 0.13), L = 0.11 * r;
          ctx.moveTo(...A); ctx.quadraticCurveTo(A[0] + Math.cos(a - 0.35) * L * 0.7, A[1] + Math.sin(a - 0.35) * L * 0.7, A[0] + Math.cos(a) * L, A[1] + Math.sin(a) * L);
        }
        ctx.lineWidth = 1.2; ctx.strokeStyle = `rgba(255,245,220,${0.8 * alpha})`; ctx.stroke();
        for (let j = 0; j < 5; j++) { const a = Math.PI * (0.25 + j * 0.13), L = 0.11 * r; dot(ctx, A[0] + Math.cos(a) * L, A[1] + Math.sin(a) * L, 0.9, `rgba(255,255,240,${0.9 * alpha})`); }
        // scale bands across the limb
        ctx.beginPath();
        for (const [a, b, n0, w0] of [[H, K, 4, 0.085], [K, A, 4, 0.06]]) {
          const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
          for (let j = 1; j < n0; j++) { const c = [lerp(a[0], b[0], j / n0), lerp(a[1], b[1], j / n0)], ww = r * w0 * 0.7; ctx.moveTo(c[0] - nx * ww, c[1] - ny * ww); ctx.quadraticCurveTo(c[0] + dx / l * 2.5, c[1] + dy / l * 2.5, c[0] + nx * ww, c[1] + ny * ww); }
        }
        ctx.lineWidth = 0.55; ctx.strokeStyle = `rgba(200,255,230,${0.35 * alpha})`; ctx.stroke();
        dot(ctx, ...K, 1.4, `rgba(220,255,240,${0.6 * alpha})`);
      }

      drawHead(ctx, t, pts) {
        const r = this.r, H = this.headFrame(pts), at = (x, y) => { const p = H.at(x, y); return [p.x, p.y]; };
        const jaw = 0.05 + 0.02 * Math.sin(t * 1.5);
        // flowing mane behind the head
        ctx.beginPath();
        for (let j = 0; j < 9; j++) {
          const b = at(-0.08 - j * 0.02, -0.1 + j * 0.03), L = 0.35 + 0.1 * hash(j, 71), wave = Math.sin(t * 2 + j * 0.8) * 0.05;
          ctx.moveTo(...b);
          ctx.quadraticCurveTo(...at(-0.2 - L * 0.4, -0.12 + j * 0.03 + wave), ...at(-0.15 - L, -0.02 + j * 0.035 + wave * 2));
        }
        ctx.lineWidth = 1.1; ctx.strokeStyle = 'rgba(255,215,140,0.45)'; ctx.stroke();
        // antlers: a main beam with two tines on each
        for (const [ox, sc, al] of [[0, 1, 0.85], [0.05, 0.8, 0.5]]) {
          const b0 = at(0.02 + ox, -0.11), b1 = at(-0.22 * sc + ox, -0.36 * sc), b2 = at(-0.45 * sc + ox, -0.42 * sc);
          ctx.beginPath();
          ctx.moveTo(...b0); ctx.quadraticCurveTo(...b1, ...b2);
          ctx.moveTo(...at(-0.13 * sc + ox, -0.27 * sc)); ctx.lineTo(...at(-0.08 * sc + ox, -0.42 * sc));
          ctx.moveTo(...at(-0.3 * sc + ox, -0.39 * sc)); ctx.lineTo(...at(-0.3 * sc + ox, -0.55 * sc));
          ctx.shadowColor = 'rgba(255,220,150,0.6)'; ctx.shadowBlur = r * 0.04;
          ctx.lineWidth = r * 0.016 + 1.2; ctx.strokeStyle = `rgba(255,215,150,${0.45 * al})`; ctx.stroke(); ctx.shadowBlur = 0;
          ctx.lineWidth = 1; ctx.strokeStyle = `rgba(255,248,230,${0.9 * al})`; ctx.stroke();
          for (const q of [b2, at(-0.08 * sc + ox, -0.42 * sc), at(-0.3 * sc + ox, -0.55 * sc)]) dot(ctx, ...q, 1.3, `rgba(255,250,235,${0.9 * al})`);
        }
        // head: long snout, open mouth
        ctx.beginPath();
        ctx.moveTo(...at(-0.1, -0.1));
        ctx.quadraticCurveTo(...at(0.06, -0.17), ...at(0.2, -0.12));
        ctx.quadraticCurveTo(...at(0.36, -0.1), ...at(0.46, -0.05));
        ctx.quadraticCurveTo(...at(0.5, 0), ...at(0.44, 0.02));
        ctx.lineTo(...at(0.12, 0.03));
        ctx.lineTo(...at(0.38, 0.05 + jaw));
        ctx.quadraticCurveTo(...at(0.36, 0.11 + jaw), ...at(0.22, 0.11 + jaw));
        ctx.quadraticCurveTo(...at(0.05, 0.13), ...at(-0.08, 0.1));
        const g = ctx.createRadialGradient(...at(0.15, -0.04), 0, ...at(0.15, 0), 0.4 * r);
        g.addColorStop(0, 'rgba(120,255,215,0.36)'); g.addColorStop(1, 'rgba(40,160,170,0.16)');
        ctx.shadowColor = 'rgba(100,255,210,0.7)'; ctx.shadowBlur = r * 0.1;
        ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(170,255,225,0.75)'; ctx.stroke(); ctx.shadowBlur = 0;
        ctx.fillStyle = g; ctx.fill(); // the open back of the head blends into the neck
        // brow tuft, nose ridges, fangs
        ctx.beginPath();
        ctx.moveTo(...at(0.06, -0.14)); ctx.quadraticCurveTo(...at(0.1, -0.24), ...at(0.0, -0.26));
        ctx.moveTo(...at(0.12, -0.15)); ctx.quadraticCurveTo(...at(0.16, -0.23), ...at(0.08, -0.27));
        for (let i = 0; i < 4; i++) { ctx.moveTo(...at(0.26 + i * 0.045, -0.12 + i * 0.015)); ctx.lineTo(...at(0.27 + i * 0.045, -0.09 + i * 0.015)); }
        ctx.lineWidth = 0.9; ctx.strokeStyle = 'rgba(255,225,160,0.55)'; ctx.stroke();
        ctx.beginPath();
        for (const [x, d] of [[0.36, 1], [0.3, 1], [0.34, -1]]) { const y0 = d > 0 ? 0.03 : 0.05 + jaw; ctx.moveTo(...at(x, y0)); ctx.lineTo(...at(x + 0.012, y0 + d * 0.045)); ctx.lineTo(...at(x + 0.024, y0)); }
        ctx.fillStyle = 'rgba(255,250,235,0.75)'; ctx.fill();
        // beard under the jaw
        ctx.beginPath();
        for (let j = 0; j < 6; j++) { const b = at(0.1 + j * 0.035, 0.12 + jaw * 0.5), w = Math.sin(t * 2 + j) * 0.03; ctx.moveTo(...b); ctx.quadraticCurveTo(...at(0.08 + j * 0.03 + w, 0.22), ...at(0.03 + j * 0.03 + w * 2, 0.3 + j * 0.01)); }
        ctx.lineWidth = 0.9; ctx.strokeStyle = 'rgba(255,225,160,0.45)'; ctx.stroke();
        // two long whiskers flowing back from the upper lip
        for (const side of [-1, 1]) {
          ctx.beginPath();
          for (let i = 0; i <= 30; i++) {
            const k = i / 30, x = 0.42 - k * 1.1, y = -0.02 + side * 0.04 + Math.sin(k * 7 - t * 2.4 + side) * 0.08 * k + k * 0.15 * side;
            i ? ctx.lineTo(...at(x, y)) : ctx.moveTo(...at(x, y));
          }
          ctx.lineWidth = 1.1; ctx.strokeStyle = 'rgba(255,230,170,0.55)'; ctx.stroke();
          const k = 1, tip = at(0.42 - k * 1.1, -0.02 + side * 0.04 + Math.sin(k * 7 - t * 2.4 + side) * 0.08 * k + k * 0.15 * side);
          halo(ctx, ...tip, 0.04 * r, 'rgba(255,230,160,0.5)'); dot(ctx, ...tip, 1.1, 'rgba(255,250,230,0.9)');
        }
        // cheek fin: a small webbed fan behind the jaw
        const cb = at(-0.02, 0.06), cf = [[-0.2, 0.0], [-0.22, 0.09], [-0.17, 0.17]].map(([x, y]) => at(x, y + Math.sin(t * 2.6 + x * 9) * 0.01));
        ctx.beginPath(); ctx.moveTo(...cb); cf.forEach((q) => ctx.lineTo(...q)); ctx.closePath();
        ctx.fillStyle = 'rgba(120,255,210,0.14)'; ctx.fill();
        ctx.beginPath(); for (const q of cf) { ctx.moveTo(...cb); ctx.lineTo(...q); }
        ctx.lineWidth = 0.9; ctx.strokeStyle = 'rgba(200,255,235,0.55)'; ctx.stroke();
        // nose bulb with a curled nostril, and scale rows over the snout
        const nb = at(0.42, -0.07);
        ctx.beginPath(); ctx.arc(...nb, 0.035 * r, Math.PI * 0.9, Math.PI * 2.3); ctx.lineWidth = 0.9; ctx.strokeStyle = 'rgba(200,255,235,0.55)'; ctx.stroke();
        ctx.beginPath(); ctx.arc(...nb, 0.013 * r, 0, Math.PI * 1.5); ctx.lineWidth = 0.8; ctx.strokeStyle = 'rgba(255,240,200,0.6)'; ctx.stroke();
        ctx.beginPath();
        for (let row = 0; row < 3; row++) for (let i = 0; i < 6 - row; i++) {
          const c = at(0.0 + i * 0.06 + row * 0.04, -0.12 + row * 0.035), rad = 0.02 * r, ang = Math.atan2(H.d.y, H.d.x) + Math.PI;
          ctx.moveTo(c[0] + Math.cos(ang - 1.1) * rad, c[1] + Math.sin(ang - 1.1) * rad); ctx.arc(...c, rad, ang - 1.1, ang + 1.1);
        }
        ctx.lineWidth = 0.5; ctx.strokeStyle = 'rgba(190,255,230,0.3)'; ctx.stroke();
        // eye
        const E = at(0.16, -0.07);
        halo(ctx, ...E, 0.1 * r, 'rgba(255,230,120,0.45)');
        ctx.beginPath(); ctx.arc(...E, 0.05 * r, Math.PI * 1.05, Math.PI * 1.95); // heavy brow over the eye
        ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(255,225,160,0.6)'; ctx.stroke();
        ctx.beginPath(); ctx.arc(...E, 0.035 * r, 0, TAU);
        ctx.fillStyle = 'rgba(255,225,110,0.8)'; ctx.fill();
        ctx.beginPath(); ctx.arc(...E, 0.015 * r + 0.5, 0, TAU);
        ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = 'rgba(20,20,0,0.9)'; ctx.fill(); ctx.globalCompositeOperation = 'lighter';
        dot(ctx, E[0] - 0.01 * r, E[1] - 0.012 * r, 1, 'rgba(255,255,255,0.95)');
      }

      drawPearl(ctx, t, pts) {
        const r = this.r, c = this.pearl(t, pts), R = 0.12 * r;
        halo(ctx, c.x, c.y, R * 3.5, 'rgba(255,240,200,0.16)');
        halo(ctx, c.x, c.y, R * 2, 'rgba(255,250,230,0.5)');
        // flames licking off the pearl
        ctx.beginPath();
        for (let j = 0; j < 7; j++) {
          const a = (j / 7) * TAU + t * 0.8, L = R * (1.8 + 0.6 * Math.sin(t * 4 + j));
          ctx.moveTo(c.x + Math.cos(a) * R, c.y + Math.sin(a) * R);
          ctx.quadraticCurveTo(c.x + Math.cos(a + 0.4) * L * 0.8, c.y + Math.sin(a + 0.4) * L * 0.8, c.x + Math.cos(a + 0.7) * L, c.y + Math.sin(a + 0.7) * L);
        }
        ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(255,220,150,0.45)'; ctx.stroke();
        ctx.beginPath(); ctx.arc(c.x, c.y, R, 0, TAU);
        ctx.fillStyle = 'rgba(255,250,235,0.75)'; ctx.fill();
        // a swirl turning inside it, and a crescent of shade so it reads as a sphere
        ctx.beginPath(); ctx.arc(c.x, c.y, R * 0.6, t * 2, t * 2 + Math.PI * 1.2);
        ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(255,210,140,0.8)'; ctx.stroke();
        ctx.beginPath(); ctx.arc(c.x, c.y, R * 0.35, t * 2 + Math.PI, t * 2 + Math.PI * 2);
        ctx.lineWidth = 0.8; ctx.strokeStyle = 'rgba(255,200,120,0.7)'; ctx.stroke();
        dot(ctx, c.x - R * 0.35, c.y - R * 0.4, 1.6, 'rgba(255,255,255,1)');
        // a tilted ring of sparks orbiting it
        ctx.beginPath(); ctx.ellipse(c.x, c.y, R * 2.1, R * 0.6, -0.4, 0, TAU);
        ctx.lineWidth = 0.5; ctx.strokeStyle = 'rgba(255,230,170,0.25)'; ctx.stroke();
        for (let j = 0; j < 6; j++) {
          const a = t * 1.6 + (j / 6) * TAU, ex = Math.cos(a) * R * 2.1, ey = Math.sin(a) * R * 0.6;
          const x = c.x + ex * Math.cos(-0.4) - ey * Math.sin(-0.4), y = c.y + ex * Math.sin(-0.4) + ey * Math.cos(-0.4);
          dot(ctx, x, y, 1.2, `rgba(255,240,190,${0.4 + 0.5 * (Math.sin(a) > 0 ? 1 : 0.3)})`);
        }
      }

      anchors(t) {
        const r = this.r, pts = this.spine(t), N = pts.length - 1, H = this.headFrame(pts), pr = this.pearl(t, pts);
        const at = (i, f) => { const n = normalAt(pts, i), w = this.width(i / N) * f; return { x: (pts[i].x + n.x * w) * r, y: (pts[i].y + n.y * w) * r }; };
        return [
          { ...H.at(-0.3, -0.4), label: 'ANTLER' },
          { ...H.at(-0.2, 0.12), label: 'WHISKER' },
          { x: pr.x, y: pr.y, label: 'PEARL' },
          { ...H.at(0.16, -0.07), label: 'EYE' },
          { ...H.at(0.15, 0.25), label: 'BEARD' },
          { ...at(45, -1.6), label: 'MANE' },
          { ...at(55, -0.3), label: 'SCALES' },
          { ...at(60, 0.7), label: 'BELLY' },
          { ...at(66, 2.8), label: 'CLAW' },
          { x: pts[N].x * r, y: pts[N].y * r, label: 'TAIL-TUFT' },
        ];
      }
    }

    return EasternDragon;
  });
})(typeof window !== 'undefined' ? window.Specimen : null);
