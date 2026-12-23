/*
 * Bioluminescent specimen scan: the HUD effect used on this site. Needs specimen-scan.js first.
 * One procedural deep-sea creature floats inside <canvas class="scan" data-specimens="medusa,squid,...">.
 * Every HOLD seconds it dissolves into light particles that re-form as the next species,
 * while HUD annotation boxes track its anatomy.
 */
(() => {
  const canvases = document.querySelectorAll('canvas.scan');
  if (!canvases.length || !window.Specimen) return;
  const SPECIES = window.Specimen.species; // creatures are defined in specimen-scan.js

  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const HUD_FONT = 'VT323, "DM Mono", monospace';
  const TAU = Math.PI * 2;
  const HOLD = 10;     // seconds each species is shown
  const MORPH = 2.8;   // seconds of particle transformation
  const PARTICLES = 1400;
  let nextId = 12080;

  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[(Math.random() * arr.length) | 0];
  const pad = (n) => String(Math.max(0, Math.round(n))).padStart(3, '0');
  const lerp = (a, b, k) => a + (b - a) * k;
  const clamp01 = (x) => Math.max(0, Math.min(1, x));
  const smooth = (x) => { x = clamp01(x); return x * x * (3 - 2 * x); };

  // HUD colours follow the creature on screen: set each frame from its hue
  let HUE = 186;
  const hueOf = (c) => { const h = window.Specimen.hue && c ? window.Specimen.hue(c) : null; return h && h.s ? h.h : 186; };
  const mixHue = (a, b, k) => { const d = ((b - a + 540) % 360) - 180; return (a + d * k + 360) % 360; };
  const ACC = (a) => `hsla(${HUE | 0},95%,72%,${a})`;   // accent: pointer, frame, locked tags
  const HOT = (a) => `hsla(${HUE | 0},100%,90%,${a})`;  // bright accent text
  const INK = (a) => `hsla(${HUE | 0},45%,94%,${a})`;   // tag text and brackets
  const DIM = (a) => `hsla(${HUE | 0},30%,80%,${a})`;   // secondary readouts

  /* ---------------- drawing helpers ---------------- */

  function dot(ctx, x, y, r, color) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fillStyle = color;
    ctx.fill();
  }

  function brackets(ctx, x, y, w, h, s) {
    ctx.beginPath();
    ctx.moveTo(x, y + s); ctx.lineTo(x, y); ctx.lineTo(x + s, y);
    ctx.moveTo(x + w - s, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + s);
    ctx.moveTo(x + w, y + h - s); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w - s, y + h);
    ctx.moveTo(x + s, y + h); ctx.lineTo(x, y + h); ctx.lineTo(x, y + h - s);
    ctx.stroke();
  }

  const boxCenter = (sp) => ({ x: ((sp.box[0] + sp.box[2]) / 2) * sp.r, y: ((sp.box[1] + sp.box[3]) / 2) * sp.r });

  // Render a species offscreen and pick bright pixels as particle seeds (coords relative to box centre)
  function samplePoints(sp, t, n) {
    const r = sp.r, [x0, y0, x1, y1] = sp.box, m = 12;
    const W = Math.ceil((x1 - x0) * r + 2 * m), H = Math.ceil((y1 - y0) * r + 2 * m);
    const oc = document.createElement('canvas');
    oc.width = W; oc.height = H;
    const o = oc.getContext('2d', { willReadFrequently: true });
    o.fillStyle = '#000'; o.fillRect(0, 0, W, H);
    o.globalCompositeOperation = 'lighter';
    o.translate(m - x0 * r, m - y0 * r);
    sp.draw(o, t);
    const d = o.getImageData(0, 0, W, H).data, bc = boxCenter(sp), pts = [];
    for (let y = 0; y < H; y += 2) {
      for (let x = 0; x < W; x += 2) {
        const i = (y * W + x) * 4, l = Math.max(d[i], d[i + 1], d[i + 2]);
        if (l > 55 && Math.random() < (l / 255) ** 1.3) {
          pts.push({ x: x - m + x0 * r - bc.x, y: y - m + y0 * r - bc.y, c: [d[i], d[i + 1], d[i + 2]] });
        }
      }
    }
    if (!pts.length) pts.push({ x: 0, y: 0, c: [200, 220, 255] });
    const out = [];
    for (let i = 0; i < n; i++) out.push(pts[(Math.random() * pts.length) | 0]);
    return out.sort((a, b) => a.y - b.y || a.x - b.x);
  }

  /* ---------------- HUD tags ---------------- */

  class Tag {
    constructor(scene, t, idx, locked = false) {
      this.scene = scene;
      this.idx = idx;
      this.id = (nextId += (rand(2, 40) | 0));
      this.born = t;
      this.life = rand(2.2, 3.8);
      this.size = rand(22, 46);
      this.filled = Math.random() < 0.35;
      this.locked = locked;
      this.grow = 1;
      const a = scene.anchorsWorld(t)[idx];
      this.side = a.x >= scene.pos.x ? 1 : -1;  // labels fan outward
      this.px = null; this.py = null;
    }

    dead(t) { return !this.locked && t - this.born > this.life; }

    draw(ctx, t, w) {
      const a = this.scene.anchorsWorld(t)[this.idx];
      if (!a) return;
      // a locked tag stays alive, enlarges and turns cyan
      if (this.locked) this.born = Math.max(this.born, t - this.life + 0.6);
      this.grow = lerp(this.grow, this.locked ? 1.4 : 1, 0.15);
      this.px = this.px == null ? a.x : lerp(this.px, a.x, 0.25);
      this.py = this.py == null ? a.y : lerp(this.py, a.y, 0.25);
      const age = t - this.born;
      if (age < 0.18 && !this.locked && Math.random() < 0.5) return; // boot flicker
      const fadeOut = Math.min(1, (this.life - age) / 0.3);
      const zoom = 1 + Math.max(0, 1 - age / 0.25) * 1.2;
      const s = this.size * zoom * this.grow, x = this.px, y = this.py;
      const ink = this.locked ? ACC(0.95) : INK(0.9);

      ctx.save();
      ctx.globalAlpha = Math.max(0, fadeOut);
      ctx.strokeStyle = ink;
      ctx.lineWidth = this.locked ? 1.4 : 1;
      brackets(ctx, x - s / 2, y - s / 2, s, s, Math.max(5, s * 0.22));
      ctx.strokeRect(x - 4, y - 4, 8, 8);
      if (this.locked) {
        // rotating inner reticle
        ctx.beginPath();
        ctx.arc(x, y, s * 0.28, t * 3, t * 3 + Math.PI * 1.4);
        ctx.stroke();
      } else if (Math.sin(t * 9 + this.id) > 0) ctx.strokeRect(x + s * 0.18, y - s * 0.32, 6, 6);

      let lx = x + this.side * (s / 2 + 10);
      const ly = y - s / 2 - 4;
      const label = `${this.locked ? '◉ ' : ''}${a.label}-${this.id}`;
      ctx.font = `${this.locked ? 20 : 18}px ${HUD_FONT}`;
      const tw = ctx.measureText(label).width;
      if (this.side < 0) lx -= tw;
      lx = Math.max(6, Math.min(w - 6 - tw, lx));
      const shown = label.slice(0, Math.ceil(label.length * Math.min(1, age / 0.4)));

      if (this.filled || this.locked) {
        ctx.fillStyle = this.locked ? ACC(0.16) : DIM(0.28);
        ctx.fillRect(lx - 3, ly - 15, tw + 6, 34);
      }
      ctx.fillStyle = this.locked ? HOT(1) : INK(0.95);
      ctx.fillText(shown, lx, ly);
      ctx.font = `14px ${HUD_FONT}`;
      ctx.fillStyle = this.locked ? ACC(0.85) : DIM(0.7);
      ctx.fillText(this.locked ? `LOCKED  X0 ${pad(x)}  Y0 ${pad(y)}` : `X0 ${pad(x)}  Y0 ${pad(y)}`, lx, ly + 13);

      ctx.beginPath();
      ctx.moveTo(x + (this.side * s) / 2, y - s / 2);
      ctx.lineTo(this.side > 0 ? lx - 3 : lx + tw + 3, ly + 2);
      ctx.strokeStyle = this.locked ? ACC(0.5) : DIM(0.35);
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();
    }
  }

  /* ---------------- shared pointer + device profile ---------------- */

  const pointer = { x: -1e4, y: -1e4, active: false };
  addEventListener('pointermove', (e) => { pointer.x = e.clientX; pointer.y = e.clientY; pointer.active = e.pointerType !== 'touch'; }, { passive: true });
  document.addEventListener('pointerleave', () => { pointer.active = false; });

  // Lighter rendering on small or low-power devices
  const LOW = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4 || matchMedia('(max-width: 700px)').matches;

  /* ---------------- scene ---------------- */

  function Scene(canvas) {
    const ctx = canvas.getContext('2d');
    const mini = canvas.classList.contains('mini');
    const order = (canvas.dataset.specimens || 'medusa,squid,comb-jelly,anglerfish')
      .split(',').map((s) => SPECIES[s.trim()]).filter(Boolean);
    const cycles = order.length > 1;
    const showTags = canvas.dataset.tags !== 'off';
    const particleCount = LOW ? 700 : PARTICLES;
    let w = 0, h = 0, dpr = 1, R = 100, cx = 0, cy = 0;
    let idx = 0, cur = null, next = null, state = 'hold', phaseStart = 0, morphStart = 0, particles = null;
    let tags = [], snow = [], running = false, visible = true, last = 0, frame = 0, skip = false;
    const follow = { x: 0, y: 0, a: 0 };     // smoothed pointer influence
    const t0 = performance.now();
    const scene = { pos: { x: 0, y: 0, a: 0 } };

    scene.anchorsWorld = (t) => {
      if (state !== 'hold') return [];
      const bc = boxCenter(cur), { x, y, a } = scene.pos, cos = Math.cos(a), sin = Math.sin(a);
      return cur.anchors(t).map((p) => {
        const lx = p.x - bc.x, ly = p.y - bc.y;
        return { x: x + lx * cos - ly * sin, y: y + lx * sin + ly * cos, label: p.label };
      });
    };

    function fitR(Sp) {
      const probe = new Sp(1);
      const bw = probe.box[2] - probe.box[0], bh = probe.box[3] - probe.box[1];
      return Math.min((w - 40) / bw, (h - 70) / bh) * 0.86;
    }

    function layout() {
      const narrow = w < 700;
      if (mini) {
        R = fitR(order[0]);
        cx = w / 2; cy = h / 2 + 12;
      } else {
        R = narrow ? Math.min(w * 0.2, h * 0.13) : Math.min(w * 0.13, h * 0.18);
        cx = narrow ? w * 0.6 : w * 0.7;
        cy = h * 0.5;
      }
      cur = new order[idx % order.length](R);
      next = null; particles = null; state = 'hold';
      const density = (mini ? 14000 : 9000) * (LOW ? 2 : 1);
      snow = Array.from({ length: Math.round((w * h) / density) }, () => ({ x: rand(0, w), y: rand(0, h), r: rand(0.3, 1.3), v: rand(2, 9), a: rand(0.1, 0.5) }));
      tags = [];
    }

    function resize() {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      dpr = Math.min(LOW ? 1.25 : 2, window.devicePixelRatio || 1);
      w = rect.width; h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      const t = now();
      layout();
      phaseStart = t;
      if (!running) render(reduceMotion ? 6 : t, 0);
    }

    const now = () => (performance.now() - t0) / 1000;

    function beginMorph(t) {
      next = new order[(idx + 1) % order.length](R);
      const a = samplePoints(cur, t, particleCount), b = samplePoints(next, t, particleCount);
      particles = a.map((p, i) => ({ a: p, b: b[i], spin: rand(-1.4, 1.4), jit: rand(0.3, 1.2) }));
      state = 'morph';
      morphStart = t;
      tags = [];
      if (!mini && window.siteSound) window.siteSound.ping();
    }

    function drawParticles(p) {
      const vis = Math.sin(Math.PI * clamp01(p)) ** 0.6;
      const q = smooth((p - 0.1) / 0.8), swirl = Math.sin(Math.PI * q);
      for (const pt of particles) {
        let x = lerp(pt.a.x, pt.b.x, q), y = lerp(pt.a.y, pt.b.y, q);
        const ang = swirl * pt.spin, s = 1 + swirl * pt.jit * 0.25;
        const c = Math.cos(ang), sn = Math.sin(ang);
        [x, y] = [(x * c - y * sn) * s, (x * sn + y * c) * s];
        const col = pt.a.c.map((v, i) => lerp(v, pt.b.c[i], q) | 0);
        ctx.fillStyle = `rgba(${col[0]},${col[1]},${col[2]},${vis * 0.9})`;
        ctx.fillRect(x - 0.8, y - 0.8, 1.7, 1.7);
      }
    }

    function drawSpecies(sp, t, alpha) {
      if (alpha <= 0.01) return;
      const bc = boxCenter(sp);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(-bc.x, -bc.y);
      sp.draw(ctx, t);
      ctx.restore();
    }

    // Pointer in canvas coordinates, or null when it is not over this canvas
    function localPointer() {
      if (!pointer.active || reduceMotion) return null;
      const r = canvas.getBoundingClientRect();
      const x = pointer.x - r.left, y = pointer.y - r.top;
      return x >= 0 && y >= 0 && x <= r.width && y <= r.height ? { x, y } : null;
    }

    function render(t, dt) {
      // timeline
      if (!reduceMotion && cycles) {
        if (state === 'hold' && t - phaseStart >= HOLD) beginMorph(t);
        if (state === 'morph' && t - morphStart >= MORPH) {
          cur = next; next = null; particles = null;
          idx = (idx + 1) % order.length;
          state = 'hold'; phaseStart = t;
        }
      }
      const p = state === 'morph' ? (t - morphStart) / MORPH : 0;
      HUE = state === 'morph' && next ? mixHue(hueOf(cur), hueOf(next), smooth(p)) : hueOf(cur);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, w, h);

      // marine snow
      for (const s of snow) {
        s.y -= s.v * dt; s.x += Math.sin(t * 0.3 + s.r * 10) * 2 * dt;
        if (s.y < 0) { s.y = h; s.x = rand(0, w); }
        dot(ctx, s.x, s.y, s.r, `rgba(180,200,255,${s.a})`);
      }

      // the specimen leans and drifts toward the pointer
      const lp = localPointer();
      const k = Math.min(1, dt * 2.2);
      if (lp) {
        follow.x = lerp(follow.x, Math.max(-0.5, Math.min(0.5, (lp.x - cx) / w)) * R * 0.5, k);
        follow.y = lerp(follow.y, Math.max(-0.5, Math.min(0.5, (lp.y - cy) / h)) * R * 0.35, k);
        follow.a = lerp(follow.a, Math.max(-1, Math.min(1, (lp.x - scene.pos.x) / (R * 4))) * 0.2, k);
      } else {
        follow.x = lerp(follow.x, 0, k); follow.y = lerp(follow.y, 0, k); follow.a = lerp(follow.a, 0, k);
      }

      // gentle float
      scene.pos = {
        x: cx + Math.sin(t * 0.31) * R * 0.15 + follow.x,
        y: cy + Math.sin(t * 0.47 + 1) * R * 0.12 + follow.y,
        a: Math.sin(t * 0.23) * 0.07 + follow.a,
      };

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.translate(scene.pos.x, scene.pos.y);
      ctx.rotate(scene.pos.a);
      if (state === 'hold') {
        drawSpecies(cur, t, 1);
      } else {
        drawSpecies(cur, t, 1 - smooth(p / 0.38));
        drawSpecies(next, t, smooth((p - 0.62) / 0.38));
        drawParticles(p);
      }
      ctx.restore();

      // tracking frame around the specimen
      const sp = state === 'morph' ? null : cur;
      const bw = sp ? (cur.box[2] - cur.box[0]) * R : lerp((cur.box[2] - cur.box[0]) * R, (next.box[2] - next.box[0]) * R, smooth(p));
      const bh = sp ? (cur.box[3] - cur.box[1]) * R : lerp((cur.box[3] - cur.box[1]) * R, (next.box[3] - next.box[1]) * R, smooth(p));
      const fx = scene.pos.x - bw / 2 - 16, fy = scene.pos.y - bh / 2 - 16, fw = bw + 32, fh = bh + 32;
      ctx.lineWidth = 1;
      ctx.strokeStyle = state === 'morph' ? ACC(0.3 + 0.4 * Math.abs(Math.sin(t * 14))) : ACC(0.35);
      brackets(ctx, fx, fy, fw, fh, 14);
      ctx.font = `14px ${HUD_FONT}`;
      ctx.fillStyle = ACC(0.8);
      const n = String(idx + 1).padStart(2, '0');
      if (state === 'morph') {
        const pct = Math.round(clamp01(p) * 100), bars = Math.round(clamp01(p) * 10);
        ctx.fillText(`RECLASSIFYING ${'▮'.repeat(bars)}${'▯'.repeat(10 - bars)} ${pct}%`, fx, fy - 6);
        const sy = fy + fh * smooth(p);
        const sg = ctx.createLinearGradient(0, sy - 30, 0, sy);
        sg.addColorStop(0, ACC(0));
        sg.addColorStop(1, ACC(0.22));
        ctx.fillStyle = sg;
        ctx.fillRect(fx, sy - 30, fw, 30);
        ctx.fillStyle = HOT(0.8);
        ctx.fillRect(fx, sy, fw, 1);
      } else if (!mini) {
        ctx.fillText(`SPECIMEN ${n} // ${cur.taxon} — LOCK`, Math.max(8, fx), Math.max(14, fy - 6));
      }

      // annotation tags (only while a specimen is locked)
      if (state === 'hold' && showTags) {
        const pts = scene.anchorsWorld(t);
        // pointer lock-on: the body part nearest the pointer gets a locked tag
        let near = -1;
        if (lp) {
          let best = 52;
          pts.forEach((pt, i) => { const dd = Math.hypot(pt.x - lp.x, pt.y - lp.y); if (dd < best) { best = dd; near = i; } });
        }
        for (const g of tags) g.locked = g.idx === near;
        if (near >= 0 && !tags.some((g) => g.idx === near)) {
          // clear unlocked tags whose labels would collide with the new lock
          const np = pts[near];
          tags = tags.filter((g) => { const q = pts[g.idx]; return !q || Math.abs(q.y - np.y) > 44 || Math.abs(q.x - np.x) > 220; });
          if (tags.length >= 4) tags.shift();
          tags.push(new Tag(scene, t, near, true));
          if (window.siteSound) window.siteSound.blip();
        }
        tags = tags.filter((g) => !g.dead(t));
        const cap = mini ? 2 : 3;
        if (tags.filter((g) => !g.locked).length < cap && (reduceMotion || Math.random() < 0.05 || !tags.length)) {
          const live = tags.map((g) => pts[g.idx]);
          const free = pts.map((pt, i) => ({ pt, i })).filter(({ pt, i }) =>
            !tags.some((g) => g.idx === i) && live.every((q) => Math.abs(q.y - pt.y) > 44 || Math.abs(q.x - pt.x) > 220));
          if (free.length) tags.push(new Tag(scene, t - (reduceMotion ? 1 : 0), pick(free).i));
        }
        for (const g of tags) g.draw(ctx, t, w);
      }

      // pointer crosshair inside the specimen frame
      if (lp && lp.x > fx && lp.x < fx + fw && lp.y > fy && lp.y < fy + fh) {
        ctx.strokeStyle = ACC(0.55);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(lp.x - 14, lp.y); ctx.lineTo(lp.x - 5, lp.y);
        ctx.moveTo(lp.x + 5, lp.y); ctx.lineTo(lp.x + 14, lp.y);
        ctx.moveTo(lp.x, lp.y - 14); ctx.lineTo(lp.x, lp.y - 5);
        ctx.moveTo(lp.x, lp.y + 5); ctx.lineTo(lp.x, lp.y + 14);
        ctx.stroke();
        ctx.font = `13px ${HUD_FONT}`;
        ctx.fillStyle = ACC(0.7);
        ctx.fillText(`${pad(lp.x)}:${pad(lp.y)}`, lp.x + 10, lp.y + 22);
      }

      // corner readouts
      frame++;
      ctx.font = `14px ${HUD_FONT}`;
      ctx.fillStyle = DIM(0.55);
      ctx.textAlign = 'right';
      if (mini) {
        ctx.fillText(`${cur.taxon} · LIVE`, w - 14, h - 14);
      } else {
        const secs = Math.floor(t);
        const depth = 1180;
        ctx.fillText(`REC ● ${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}:${String(frame % 60).padStart(2, '0')}`, w - 16, h - 18);
        ctx.fillText(`DEPTH ${(depth + Math.sin(t * 0.1) * 6).toFixed(0)}M  ·  ${(3.1 - (depth - 1180) / 2800 + Math.sin(t * 0.07) * 0.2).toFixed(1)}°C`, w - 16, h - 34);
        if (!reduceMotion && cycles) {
          ctx.fillText(state === 'morph' ? 'SEQUENCING…' : `NEXT SCAN ${String(Math.ceil(HOLD - (t - phaseStart))).padStart(2, '0')}S`, w - 16, h - 50);
        }
      }
      ctx.textAlign = 'left';
    }

    function loop(ts) {
      if (!running) return;
      requestAnimationFrame(loop);
      // low-power devices draw at ~30fps
      if (LOW && (skip = !skip)) return;
      const dt = Math.min(0.066, (ts - last) / 1000);
      last = ts;
      render(now(), dt);
    }

    function setRunning(on) {
      if (reduceMotion || on === running) return;
      running = on;
      if (on) { last = performance.now(); requestAnimationFrame(loop); }
    }

    new ResizeObserver(resize).observe(canvas);
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; setRunning(visible && !document.hidden); }).observe(canvas);
    document.addEventListener('visibilitychange', () => setRunning(visible && !document.hidden));
  }

  // a hidden canvas gets its scene the first time it is shown, so a page can hold every creature cheaply
  const start = () => canvases.forEach((c) => {
    if (!c.hidden) { Scene(c); return; }
    new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); Scene(c); } }).observe(c);
  });
  // wait for the HUD font so the first labels don't render in a fallback face
  (document.fonts && document.fonts.load ? document.fonts.load('18px VT323').catch(() => {}) : Promise.resolve()).then(start);
})();
