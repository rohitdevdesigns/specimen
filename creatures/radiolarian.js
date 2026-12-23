/*! Specimen creature: radiolarian. Part of Specimen (https://github.com/rohitdevdesigns/specimen), MIT License, Copyright (c) 2026 Rohit Kumar. Loaded by specimen-scan.js. */
(function (S) {
  if (!S) return;
  // Radiolarian: nested lattice spheres of glass, long three-bladed spines, and a corona of living threads
  S.define('radiolarian', ({ creature, TAU, lerp, clamp01, frac, hash }) => creature('RADIOLARIA', [-1.75, -1.75, 1.75, 1.7], (K, t, ph) => {
    const C = '185,175,255', E = '245,240,255', O = '255,180,110', G = '140,235,255', ay = t * 0.16 + ph, ax = 0.45 + 0.1 * Math.sin(t * 0.2);
    K.glow([0, 0], 2.0, '130,110,255', 0.15);
    const rt = ([x, y, z]) => { const X = x * Math.cos(ay) + z * Math.sin(ay), Z = -x * Math.sin(ay) + z * Math.cos(ay); return [X, y * Math.cos(ax) - Z * Math.sin(ax), y * Math.sin(ax) + Z * Math.cos(ax)]; };
    const gold = (n) => Array.from({ length: n }, (_, i) => { const y = 1 - (2 * (i + 0.5)) / n, r = Math.sqrt(1 - y * y), a = i * 2.39996; return [r * Math.cos(a), y, r * Math.sin(a)]; });
    // drifting threads of cell body between the spines
    for (let i = 0; i < 64; i++) { const a = (i / 64) * TAU + 0.05 * Math.sin(t * 0.5 + i), L = 0.55 + 0.38 * hash(i, 1), p = K.strand([Math.cos(a) * 0.76, Math.sin(a) * 0.76], a, L, { n: 12, amp: 0.13, ph: i, w0: 0.005, w1: 0.001, c: G, a: 0.2, ea: 0.28 }); const k = frac(t * 0.25 + hash(i, 2)); K.dot(K.along(p, i % 2 ? k : 1 - k), 1.2, i % 3 ? G : O, 0.8 * Math.sin(Math.PI * k)); if (i === 58) K.tag('AXOPOD', p[9]); }
    // twelve main spines on the corners of an icosahedron
    const f = (1 + Math.sqrt(5)) / 2, ico = []; for (const a of [-1, 1]) for (const b of [-1, 1]) ico.push([0, a, b * f], [a, b * f, 0], [b * f, 0, a]);
    const spine = (v, i, front) => { const l = Math.hypot(...v), q = rt(v.map((x) => x / l)); if ((q[2] > 0) !== front) return; const d = front ? 0.95 : 0.4, p = [q[0], q[1]], h = Math.atan2(p[1], p[0]), n = Math.hypot(...p), a = [p[0] * 0.74, p[1] * 0.74], T = K.tube([0, 0.25, 0.5, 0.75, 1].map((m) => [p[0] * lerp(0.72, 1.62, m), p[1] * lerp(0.72, 1.62, m)]), (k) => 0.062 * (1 - k) ** 0.8 + 0.003); if (n < 0.15) { K.shape(K.ring(a[0], a[1], 0.08, 0.08, 3), { c: C, fill: 0.5, edge: E, ea: d }); return; }
      K.shape(T.out, { sharp: true, c: C, c2: G, fill: 0.5 * d, edge: E, ea: d, bloom: front ? 0.12 : 0 }); K.lines([T.edge(0, 0, 1), T.edge(-0.5, 0, 0.8), T.edge(0.5, 0, 0.8)], 0.8, '255,255,255', 0.55 * d); K.lines([0.18, 0.34, 0.5].flatMap((k) => [-1, 1].map((s) => { const b = T.at(k, s); return [b, [b[0] + Math.cos(h + s * 0.9) * 0.09 * (1 - k), b[1] + Math.sin(h + s * 0.9) * 0.09 * (1 - k)]]; })), 1.1, E, 0.75 * d); K.glow(T.at(1, 0), 0.12, G, 0.5 * d); if (front && !K.tags.some((x) => x[0] === 'RADIAL-SPINE')) K.tag('RADIAL-SPINE', T.at(0.6, 0)); };
    ico.forEach((v, i) => spine(v, i, false));
    // lattice shell: hexagonal windows on a sphere, back seen faintly through the front
    const shell = (n, R0, c, tag) => { const g = gold(n).map(rt), hx = R0 * 1.72 / Math.sqrt(n); for (const fr of [false, true]) g.forEach((q, i) => { if ((q[2] > 0) !== fr) return; const p = [q[0] * R0, q[1] * R0], sq = Math.max(0.15, Math.abs(q[2])), a = Math.atan2(p[1], p[0]), d = fr ? 0.4 + 0.5 * q[2] : 0.16, w = Math.max(0, Math.sin(q[0] * 4 + q[1] * 3 - t * 1.6)) ** 4; K.lines([K.ring(p[0], p[1], hx * sq, hx, 6, null, a)], fr ? 1.4 : 0.8, w > 0.4 && fr ? '255,255,255' : c, d + 0.4 * w * d, { closed: true }); if (fr) K.lines([K.ring(p[0], p[1], hx * sq * 0.7, hx * 0.7, 8, null, a)], 0.5, E, d * 0.6, { closed: true }); if (fr && i % 3 === 0) { const s = 1 + 0.13 / R0 * 0.8; K.line([p, [p[0] * s, p[1] * s]], 0.8, E, d); } }); };
    K.shape(K.ring(0, 0, 0.75, 0.75, 44), { c: C, fill: 0.1, edge: E, ea: 0.6, bloom: 0.2, skin: { seed: 180, hue: 250, span: 80, speck: 40, motes: 16, twinkle: 6, line: 'rgba(0,0,0,0)', rim: 0.7 } });
    shell(110, 0.74, C); K.glow([0, 0], 0.6, O, 0.3 + 0.08 * Math.sin(t * 1.5)); shell(46, 0.42, '255,205,170'); K.lines(ico.map((v) => { const l = Math.hypot(...v), q = rt(v.map((x) => x / l)); return [[q[0] * 0.2, q[1] * 0.2], [q[0] * 0.74, q[1] * 0.74]]; }), 1.4, E, 0.4);
    K.shape(K.ring(0, 0, 0.19, 0.19, 24, (a) => 1 + 0.05 * Math.sin(a * 5 + t * 2)), { c: O, c2: '255,90,110', fill: 0.75, edge: '255,235,205', ea: 0.95, bloom: 0.18 }); for (let i = 0; i < 9; i++) { const a = i * 2.4 + t * 0.2; K.dot([Math.cos(a) * 0.11 * Math.sqrt(hash(i, 6) + 0.2), Math.sin(a) * 0.11], 1.6, '255,245,215', 0.75); }
    ico.forEach((v, i) => spine(v, i, true));
    // golden algae living in the outer gel
    for (let i = 0; i < 18; i++) { const a = i * 2.4 + t * 0.07, d = 0.86 + 0.1 * hash(i, 9), p = [Math.cos(a) * d, Math.sin(a) * d]; K.shape(K.ring(p[0], p[1], 0.036, 0.03, 10), { c: '255,215,90', fill: 0.55, ea: 0.8, bloom: 0 }); K.dot(p, 1, '255,255,225', 0.9); if (i === 4) K.tag('SYMBIOTIC-ALGA', p); }
    K.tag('LATTICE-SHELL', [0.45, 0.42]); K.tag('MEDULLARY-SHELL', [-0.3, 0.2]); K.tag('NUCLEUS', [0, 0]); K.motes(20, [-1.6, -1.6, 1.6, 1.6], C, { seed: 35 });
  }));
})(typeof window !== 'undefined' ? window.Specimen : null);
