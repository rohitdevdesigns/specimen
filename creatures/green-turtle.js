/*! Specimen creature: green-turtle. Part of Specimen (https://github.com/rohitdevdesigns/specimen), MIT License, Copyright (c) 2026 Rohit Kumar. Loaded by specimen-scan.js. */
(function (S) {
  if (!S) return;
  // Green sea turtle: plated shell and long front flippers rowing in slow, even strokes
  S.define('green-turtle', ({ creature, TAU, lerp, clamp01, frac, hash }) => creature('CHELONIA MYDAS', [-1.75, -0.8, 1.4, 1.6], (K, t, ph) => {
    const C = '120,235,170', E = '225,255,235', Yl = '255,225,140', st = Math.sin(t * 1.25 + ph), c2 = Math.cos(t * 1.25 + ph), b = -0.05 * c2;
    K.glow([0, 0], 1.8, '70,220,150', 0.13);
    const F = K.frame(0, b, 0.03 * c2, 1);
    // patterned limbs: dark scales separated by pale seams
    const limb = (sp, wf, dim, seed) => { const T = K.tube(K.curve(F(sp), 36), wf, { joint: 0.32, c: C, c2: Yl, fill: 0.26 * dim, edge: E, ea: 0.85 * dim, bloom: 0.1 * dim, skin: dim > 0.6 ? { seed, hue: 140, span: 50, speck: 40, motes: 3 } : null }); K.inside(T.out, () => { for (let i = 0; i < 15; i++) for (let j = 0; j < 3; j++) { const p = T.at(0.06 + (i + (j % 2) / 2) * 0.062, -0.62 + j * 0.62), s = T.w(0.06 + i * 0.062) * 0.42; K.shape(K.ring(p[0], p[1], s * 1.15, s, 6, null, T.dir(i / 16)), { c: '40,140,100', fill: 0.22 * dim, edge: '170,235,150', ea: 0.38 * dim, bloom: 0, w: 0.8, sharp: true }); } }, true); return T; };
    const up = 0.16 + st * 0.42, wide = K.prof([[0, 0.12, 0.12], [0.35, 0.17, 0.15], [0.65, 0.12, 0.12], [1, 0.015, 0.015]]);
    limb([[-0.42, 0.02], [-0.3, 0.3 - up * 0.45], [0.05, 0.62 - up * 1.1], [0.42, 0.78 - up * 1.65]].map(([x, y]) => [x + 0.1, y - 0.18]), wide, 0.42, 1);
    limb([[0.72, 0.12], [1.0, 0.2 + up * 0.1], [1.3, 0.14 + up * 0.2]], (k) => 0.12 * (1 - k * 0.8), 0.45, 2);
    // neck and head
    const N = K.tube(K.curve(F([[-0.62, 0.03], [-0.85, -0.04], [-1.05, -0.1]]), 16), (k) => 0.19 - 0.03 * k, { c: C, fill: 0.32, edge: E, ea: 0.7 }); K.form(N, Yl, 0.4, { n: 7, bow: 0.05 });
    const hd = F([[-0.95, -0.27], [-1.12, -0.33], [-1.32, -0.28], [-1.47, -0.14], [-1.52, -0.02], [-1.44, 0.04], [-1.25, 0.07], [-1.02, 0.08], [-0.92, -0.05]]); K.shape(hd, { c: C, c2: Yl, fill: 0.5, edge: E, ea: 0.95, bloom: 0.14, skin: { seed: 140, hue: 130, span: 50, speck: 40, motes: 3 } });
    [[-1.12, -0.24, 0.085], [-1.28, -0.22, 0.05], [-1.02, -0.17, 0.06], [-1.08, -0.05, 0.06], [-1.18, 0.0, 0.05], [-0.98, -0.04, 0.045], [-1.2, -0.28, 0.04], [-1.4, -0.17, 0.045]].forEach(([x, y, s]) => K.shape(F(K.ring(x, y, s, s * 0.75, 6, null, 0.3)), { sharp: true, c: '60,170,120', fill: 0.4, edge: Yl, ea: 0.8, bloom: 0, w: 0.9 })); K.lines([F([[-1.51, -0.02], [-1.38, 0.0], [-1.22, 0.02]]), F([[-1.45, -0.12], [-1.43, -0.02]])], 1.2, E, 0.8); K.eye(F([-1.3, -0.12]), 0.05, { c: '255,205,110' }); K.dot(F([-1.47, -0.1]), 1.2, '255,255,255', 0.8); K.tag('EYE', F([-1.3, -0.12])); K.tag('BEAK', F([-1.5, -0.02]));
    // plastron below, then the shell
    K.shape(F([[-0.72, 0.1], [-0.4, 0.3], [0.1, 0.35], [0.55, 0.28], [0.92, 0.12], [0, 0.12]]), { c: Yl, fill: 0.36, edge: E, ea: 0.7 }); K.lines(Array.from({ length: 6 }, (_, i) => F([[-0.5 + i * 0.22, 0.14], [-0.48 + i * 0.22, 0.32]])), 0.8, E, 0.5); K.tag('PLASTRON', F([0, 0.27]));
    const sh = F([[-0.78, 0.1], [-0.76, -0.08], [-0.58, -0.32], [-0.22, -0.52], [0.2, -0.52], [0.6, -0.34], [0.9, -0.08], [1.04, 0.1], [0.5, 0.19], [-0.3, 0.2]]); K.shape(sh, { c: C, c2: '190,170,80', fill: 0.32, fill2: 0.22, edge: E, ea: 0.9, bloom: 0.16, skin: { seed: 141, hue: 110, span: 60, glow: 0.08, speck: 90, motes: 10, twinkle: 6 } });
    // scutes, each with rays of colour bursting from its growth centre
    const top = (x) => -0.52 * Math.sqrt(Math.max(0, 1 - ((x - 0.08) / 0.98) ** 2)), sc = [];
    for (let i = 0; i < 5; i++) { const x0 = -0.66 + i * 0.31, x1 = x0 + 0.31; sc.push([[x0, top(x0) + 0.01], [(x0 + x1) / 2, top((x0 + x1) / 2)], [x1, top(x1) + 0.01], [x1 + 0.04, top(x1) * 0.62], [(x0 + x1) / 2 + 0.02, top((x0 + x1) / 2) * 0.55], [x0 + 0.02, top(x0) * 0.62]]); } for (let i = 0; i < 4; i++) { const x0 = -0.62 + i * 0.36, x1 = x0 + 0.36; sc.push([[x0 + 0.04, top(x0) * 0.56], [(x0 + x1) / 2, top((x0 + x1) / 2) * 0.54], [x1 + 0.04, top(x1) * 0.56], [x1 + 0.05, 0.03], [x0 + 0.02, 0.03]]); }
    K.inside(sh, () => sc.forEach((q, i) => { const p = F(q), cx = p.reduce((a, v) => a + v[0], 0) / p.length + 0.05, cy = p.reduce((a, v) => a + v[1], 0) / p.length + 0.03; K.shape(p, { sharp: true, c: i % 2 ? '255,190,90' : '90,220,140', fill: 0.12, edge: '190,250,205', ea: 0.65, bloom: 0 }); K.lines(Array.from({ length: 26 }, (_, j) => { const v = K.along([...p, p[0]], j / 26); return [[lerp(cx, v[0], 0.12), lerp(cy, v[1], 0.12)], [lerp(cx, v[0], 0.9), lerp(cy, v[1], 0.9)]]; }), 0.7, i % 2 ? '255,200,110' : '120,235,160', 0.32); K.lines([0.35, 0.6, 0.82].map((m) => p.map((v) => [lerp(cx, v[0], m), lerp(cy, v[1], m)])), 0.5, E, 0.32, { closed: true, sharp: true }); K.glow([cx, cy], 0.13, '215,255,200', 0.22 + 0.2 * Math.sin(t * 1.4 - i * 0.6)); if (i === 2) K.tag('VERTEBRAL-SCUTE', [cx, cy]); if (i === 6) K.tag('COSTAL-SCUTE', [cx, cy]); }));
    for (let i = 0; i < 14; i++) { const x = -0.76 + i * 0.128; K.shape(F([[x, 0.045], [x + 0.12, 0.045], [x + 0.13, 0.15], [x + 0.01, 0.16]]), { sharp: true, c: Yl, fill: 0.28, edge: E, ea: 0.75, bloom: 0, w: 0.9 }); } K.tag('MARGINAL-SCUTE', F([0.5, 0.1]));
    // near flippers
    const nf = limb([[-0.5, 0.12], [-0.4, 0.42 - up * 0.5], [-0.08, 0.86 - up * 1.2], [0.42, 1.18 - up * 1.9]], K.prof([[0, 0.14, 0.14], [0.35, 0.21, 0.18], [0.65, 0.15, 0.15], [1, 0.015, 0.015]]), 1, 142); K.tag('FRONT-FLIPPER', nf.at(0.65, 0)); const rf = limb([[0.7, 0.16], [0.95, 0.34 - up * 0.12], [1.25, 0.44 - up * 0.25]], (k) => 0.14 * (1 - k * 0.75), 1, 143); K.tag('REAR-FLIPPER', rf.at(0.6, 0)); K.lines([-0.6, 0, 0.6].map((s) => nf.edge(s, 0.7, 0.98)), 0.7, E, 0.5);
    K.motes(24, [-1.7, -1, 1.6, 1.3], E, { seed: 31 });
  }));
})(typeof window !== 'undefined' ? window.Specimen : null);
