/*!
 * Specimen 1.5.0: animated creatures for any website.
 * https://github.com/rohitdevdesigns/specimen
 * MIT License, Copyright (c) 2026 Rohit Kumar
 *
 * Add this file once, then place creatures like images:
 *
 *   <script src="specimen-scan.js" async></script>
 *   <specimen-scan name="medusa"></specimen-scan>
 *
 * Attributes (all optional except name)
 *   name    one of 27 creatures, such as medusa, squid or anglerfish. Specimen.names lists them all.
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
 * The scanner takes its colour from the creature (or from color="..."). Override it in CSS with
 * --hud-color and --hud-accent, and the font with --hud-font.
 * Each creature is its own small file in creatures/, fetched the first time a page uses it.
 * For bundlers or offline use, take specimen-scan.all.js instead: every creature in one file.
 * Specimen.load('squid') fetches one ahead of time; Specimen.base changes where files come from.
 *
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
   * Creatures live in their own files (creatures/<name>.js) and load the first
   * time a page uses them. specimen-scan.all.js bundles them all in one file.
   * ================================================================ */

  const NAMES = [
    'medusa', 'moon-jelly', 'lions-mane', 'atolla', 'crystal-jelly',
    'giant-siphonophore', 'man-o-war', 'comb-jelly', 'beroe', 'squid',
    'firefly-squid', 'cuttlefish', 'vampire-squid', 'dumbo-octopus', 'glass-octopus',
    'nautilus', 'sea-angel', 'blue-dragon', 'anglerfish', 'viperfish',
    'barreleye', 'gulper-eel', 'lanternfish', 'seahorse', 'manta-ray',
    'western-dragon', 'eastern-dragon',
  ];
  const species = {};
  const waiting = {};
  const lib = { TAU, rand, lerp, clamp, clamp01, halo, dot, limb, normalAt, frac, hash, skin };
  // creature files come from wherever this script came from, so they share its version
  const me = document.currentScript || [...document.scripts].find((s) => /specimen-scan(\.all)?\.js/.test(s.src));
  let base = me && me.src ? new URL('.', me.src).href : './';

  function define(name, factory) {
    species[name] = factory(lib);
    if (waiting[name]) waiting[name].resolve(species[name]);
  }

  function load(name) {
    if (species[name]) return Promise.resolve(species[name]);
    if (!NAMES.includes(name)) return Promise.reject(new Error(`no creature called "${name}"`));
    if (!waiting[name]) {
      const w = (waiting[name] = {});
      w.promise = new Promise((resolve, reject) => { w.resolve = resolve; w.reject = reject; });
      const tag = document.createElement('script');
      tag.src = `${base}creatures/${name}.js`;
      tag.async = true;
      tag.onerror = () => { delete waiting[name]; w.reject(new Error(`could not load ${tag.src}`)); };
      document.head.append(tag);
    }
    return waiting[name].promise;
  }

  /* ================================================================
   * <specimen-scan>
   * ================================================================ */

  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const STILL_AT = 6; // moment used for still pictures
  const slug = (label) => label.toLowerCase().replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '');
  const partsOf = (name) => (species[name] ? new species[name](1).anchors(0).map((a) => slug(a.label)) : []);
  let nextTag = 12080;
  // The HUD takes its hue from the creature: draw it once, small, and average the colour of its glow
  const hues = new WeakMap();
  function hueOf(Species) {
    if (hues.has(Species)) return hues.get(Species);
    let hsl = null;
    try {
      const n = 96, cv = document.createElement('canvas'); cv.width = cv.height = n;
      const g = cv.getContext('2d', { willReadFrequently: true }), c = new Species(10), b = c.box;
      const k = (n * 0.9) / Math.max(b[2] - b[0], b[3] - b[1]) / 10;
      g.translate(n / 2, n / 2); g.scale(k, k); g.translate(-((b[0] + b[2]) / 2) * 10, -((b[1] + b[3]) / 2) * 10);
      g.globalCompositeOperation = 'lighter';
      c.draw(g, 1.3);
      const d = g.getImageData(0, 0, n, n).data;
      let R = 0, G = 0, B = 0, W = 0;
      for (let i = 0; i < d.length; i += 4) {
        const sat = Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2]), w = d[i + 3] * (sat + 8);
        R += d[i] * w; G += d[i + 1] * w; B += d[i + 2] * w; W += w;
      }
      if (W) {
        const r = R / W / 255, gg = G / W / 255, bb = B / W / 255, mx = Math.max(r, gg, bb), mn = Math.min(r, gg, bb), dl = mx - mn;
        let h = 0;
        if (dl > 0.01) h = (mx === r ? ((gg - bb) / dl) % 6 : mx === gg ? (bb - r) / dl + 2 : (r - gg) / dl + 4) * 60;
        hsl = { h: (h + 360) % 360, s: dl > 0.03 ? 1 : 0 };
      }
    } catch (e) { /* a creature that cannot be sampled keeps the default HUD colours */ }
    hues.set(Species, hsl);
    return hsl;
  }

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
      if (!Species) {
        this._creature = null;
        if (!NAMES.includes(name)) console.warn(`<specimen-scan>: no creature called "${name}". Try ${NAMES.join(', ')}.`);
        else if (this._loading !== name) {
          // fetch this creature's file, then draw it
          this._loading = name;
          load(name).then(() => {
            if (!this.isConnected || (this.getAttribute('name') || 'medusa') !== name) return;
            this._read(); this._fit(); this._schedule();
          }, (e) => console.warn(`<specimen-scan>: ${e.message}`));
        }
      } else if (!(this._creature instanceof Species)) this._creature = new Species(100);

      const speed = parseFloat(this.getAttribute('speed'));
      this._speed = Number.isFinite(speed) ? Math.max(0, speed) : 1;
      this._follow = this.getAttribute('follow') !== 'off';
      const color = this.getAttribute('color');
      this._color = color && CSS.supports('color', color) ? color : null;
      this._light = this.getAttribute('theme') === 'light';
      // on light pages the glow is turned into ink; a chosen colour is used as it is
      const want = (this.getAttribute('parts') || 'off').trim().toLowerCase();
      this._position = this.hasAttribute('position') && this.getAttribute('position') !== 'off';
      const key = `${name}|${want}|${!!Species}`;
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
      // pointer, frame and tags follow the creature's colour (or the chosen colour); CSS can still override
      const hue = hueOf(c.constructor), L = this._light;
      const tint = hue && hue.s ? (l, sat) => `hsl(${hue.h.toFixed(0)} ${sat}% ${l}%)` : null;
      const ink = prop('--hud-color') || (tint ? tint(L ? 14 : 93, L ? 35 : 45) : (L ? '#141a24' : '#ebf2ff'));
      const accent = prop('--hud-accent') || this._color || (tint ? tint(L ? 32 : 72, L ? 75 : 95) : (L ? '#0b7a8c' : '#6ff3ff'));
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

  const api = { version: '1.5.0', names: NAMES, parts: partsOf, species, load, define, add, draw: { halo, dot },
    hue: (x) => hueOf(typeof x === 'function' ? x : x.constructor) };
  // where creature files are fetched from; set it if you host the files somewhere else
  Object.defineProperty(api, 'base', { get: () => base, set: (v) => { base = new URL(v, location.href).href.replace(/\/?$/, '/'); } });
  window.Specimen = api;
  customElements.define('specimen-scan', SpecimenScan);
})();
