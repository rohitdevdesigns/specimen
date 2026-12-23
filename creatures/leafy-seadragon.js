/*! Specimen creature: leafy-seadragon. Part of Specimen (https://github.com/rohitdevdesigns/specimen), MIT License, Copyright (c) 2026 Rohit Kumar. Loaded by specimen-scan.js. */
(function (S) {
  if (!S) return;
  // Leafy seadragon: a jointed golden body lost in a drifting thicket of leaf-shaped lobes
  S.define('leafy-seadragon', ({ creature, TAU, lerp, clamp01, frac, hash }) => creature('PHYCODURUS EQUES', [-1.85, -1.45, 1.9, 1.45], (K, t, ph) => {
    const C = '255,215,110', L = '170,240,120', E = '255,250,215', V = '215,140,255', b = 0.04 * Math.sin(t * 0.8 + ph);
    K.glow([0, 0], 1.8, '210,220,90', 0.12);
    const sp = K.curve([[-1.02, -0.62 + b], [-0.72, -0.72 + b], [-0.5, -0.42 + b], [-0.3, -0.02 + b], [0.12, 0.16 + b], [0.55, 0.02 + b], [0.85, 0.28 + b], [1.2, 0.62 + b * 2], [1.62, 0.6 + b * 3], [1.8, 0.35 + b * 3]], 110);
    const T = K.tube(sp, K.prof([[0, 0.09, 0.09], [0.08, 0.13, 0.14], [0.18, 0.09, 0.09], [0.3, 0.13, 0.16], [0.42, 0.2, 0.25], [0.52, 0.14, 0.17], [0.6, 0.075, 0.08], [0.8, 0.045, 0.045], [1, 0.015, 0.015]]));
    // one appendage: a stalk that forks into ragged leaves, each drifting on its own beat
    const leafy = (p, a, z, i, dim = 1) => {
      const sw = 0.2 * Math.sin(t * 0.9 + i * 1.3), st = K.strand(p, a + sw * 0.5, z * 0.5, { n: 10, amp: 0.25, ph: i, speed: 0.9, w0: 0.026, w1: 0.012, c: C, edge: E, a: 0.45 * dim, ea: 0.6 * dim });
      [[1, 0, 0.62], [0.72, 0.85, 0.5], [0.66, -0.8, 0.52], [0.98, 0.5, 0.45], [0.9, -0.5, 0.45]].forEach(([k, d, s], j) => {
        const q = K.along(st, k), h = a + sw + d + 0.12 * Math.sin(t * 1.3 + i + j * 2), f = K.frame(q[0], q[1], h, z * s);
        const lf = f([[0, -0.04], [0.22, -0.2], [0.42, -0.14], [0.56, -0.29], [0.76, -0.16], [1.02, -0.13], [0.9, 0.02], [1.05, 0.15], [0.74, 0.15], [0.52, 0.29], [0.38, 0.13], [0.2, 0.18], [0, 0.04]]);
        K.shape(lf, { c: L, c2: C, side: 1, fill: 0.17 * dim, edge: L, ea: 0.5 * dim, bloom: 0, w: 0.9 });
        K.lines([f([[0, 0], [0.5, 0.01], [0.95, 0]]), ...[0.2, 0.4, 0.6].flatMap((x) => [f([[x, 0], [x + 0.17, -0.17]]), f([[x + 0.05, 0], [x + 0.21, 0.17]])])], 0.5, '205,240,140', 0.28 * dim); K.dot(f([1, 0]), 1, E, 0.7 * dim);
      }); return st;
    };
    [[0.36, -1, 0.72, 0.6], [0.55, -1, 0.68, 0.6], [0.5, 1, 0.72, 0.6]].forEach(([k, s, z, d], i) => leafy(T.at(k, s), T.dir(k) + s * 1.25, z, i + 20, d * 0.6));
    K.shape(T.out, { sharp: true, c: C, c2: '255,150,90', fill: 0.45, fill2: 0.32, edge: E, ea: 0.9, bloom: 0.14, skin: { seed: 133, hue: 45, span: 45, speck: 160, motes: 10, twinkle: 5 } });
    // bony rings with a spine at each corner
    K.lines(Array.from({ length: 58 }, (_, i) => { const k = 0.17 + i * 0.0142; return [-0.98, -0.4, 0.3, 0.98].map((s) => T.at(k + 0.006 * (1 - s * s), s)); }), 1, E, 0.45); K.lines([-0.45, 0.35].map((s) => T.edge(s, 0.16, 0.95, 60)), 0.9, E, 0.45); K.lines([-1, 1].flatMap((s) => Array.from({ length: 26 }, (_, i) => { const k = 0.2 + i * 0.03, p = T.at(k, s), h = T.dir(k) + s * 1.3; return [p, [p[0] + Math.cos(h) * 0.05, p[1] + Math.sin(h) * 0.05]]; })), 1.1, E, 0.65);
    for (let i = 0; i < 7; i++) K.line([-0.8, 0, 0.8].map((s) => T.at(0.26 + i * 0.035 + 0.01 * (1 - s * s), s)), 2.6, V, 0.42);
    K.spots(T, { n: 60, c: '255,255,230', a: 0.35, size: 0.016, seed: 134, k0: 0.02, k1: 0.6 });
    // near-side leaves
    const sets = [[0.13, -1, 0.72, -0.1], [0.2, -1, 0.55, 0.2], [0.31, -1, 0.66, 0], [0.45, -1, 0.92, -0.1], [0.24, 1, 0.6, 0.1], [0.38, 1, 0.82, 0.2], [0.53, 1, 0.9, 0.1], [0.62, -1, 0.72, 0], [0.68, 1, 0.66, 0], [0.78, -1, 0.6, 0], [0.84, 1, 0.52, 0], [0.94, -1, 0.42, 0]]; sets.forEach(([k, s, z, d], i) => { const q = leafy(T.at(k, s * 0.9), T.dir(k) + s * (1.3 + d), z, i); if (i === 3) K.tag('LEAF-LOBE', [q[10][0], q[10][1] - 0.12]); if (i === 6) K.tag('APPENDAGE-STALK', q[5]); });
    // tiny see-through fins do all the swimming
    const df = T.edge(-1, 0.52, 0.6, 12); K.fin(df, df.map((p, i) => [p[0] + 0.06, p[1] - 0.17 - 0.035 * Math.sin(i * 1.4 - t * 16)]), { c: E, n: 13, fill: 0.2, bands: 1, ray: 0.5 }); K.tag('DORSAL-FIN', [df[6][0], df[6][1] - 0.1]);
    const pc = T.at(0.13, 0.7); K.fin([[pc[0], pc[1] - 0.05], [pc[0], pc[1] + 0.05]], Array.from({ length: 9 }, (_, i) => [pc[0] + 0.19, pc[1] - 0.1 + i * 0.028 + 0.02 * Math.sin(i * 1.5 - t * 18)]), { c: E, n: 9, fill: 0.25, bands: 0 }); K.tag('PECTORAL-FIN', [pc[0] + 0.14, pc[1]]);
    // long pipe snout and eye
    const S = K.tube(K.curve([[-0.98, -0.62 + b], [-1.3, -0.54 + b], [-1.72, -0.46 + b]], 24), (k) => 0.062 - 0.03 * Math.sin(Math.PI * k) + (k > 0.9 ? 0.015 : 0), { c: C, fill: 0.5, edge: E, ea: 0.9, bloom: 0.08 }); K.form(S, E, 0.35, { n: 14, bow: 0.01, long: [0] }); K.shape(K.ring(-1.74, -0.455 + b, 0.02, 0.045, 10), { c: V, fill: 0.6, edge: E, ea: 0.9 }); K.tag('PIPE-SNOUT', S.at(0.5, 0));
    leafy([-1.15, -0.63 + b], -1.7, 0.34, 40); leafy([-1.0, -0.5 + b], 1.75, 0.38, 41);
    K.eye([-0.86, -0.7 + b], 0.062, { c: '255,170,90' }); K.lines([0, 1, 2, 3, 4, 5].map((i) => { const a = i * 1.05; return [[-0.86 + Math.cos(a) * 0.075, -0.7 + b + Math.sin(a) * 0.075], [-0.86 + Math.cos(a) * 0.12, -0.7 + b + Math.sin(a) * 0.12]]; }), 1.1, V, 0.6); K.tag('EYE', [-0.86, -0.7 + b]); K.tag('BONY-RING', T.at(0.72, 0));
    K.motes(24, [-1.8, -1.4, 1.9, 1.4], L, { seed: 28 });
  }));
})(typeof window !== 'undefined' ? window.Specimen : null);
