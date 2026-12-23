/*! Specimen creature: hatchetfish. Part of Specimen (https://github.com/rohitdevdesigns/specimen), MIT License, Copyright (c) 2026 Rohit Kumar. Loaded by specimen-scan.js. */
(function (S) {
  if (!S) return;
  // Marine hatchetfish: a mirror-bright blade of a body, tube eyes turned up, a skirt of lights below
  S.define('hatchetfish', ({ creature, TAU, lerp, clamp01, frac, hash }) => creature('ARGYROPELECUS', [-1.45, -1.3, 1.7, 1], (K, t, ph) => {
    const C = '190,220,255', E = '240,250,255', G = '110,210,255', b = 0.03 * Math.sin(t * 1.3 + ph), wag = Math.sin(t * 3.2 + ph);
    K.glow([0, 0.1], 1.7, '120,180,255', 0.14);
    const sp = K.curve([[-1.0, -0.28 + b], [-0.5, -0.3 + b], [0.1, -0.24 + b], [0.62, -0.1 + b], [1.12, -0.06 + b + 0.02 * wag]], 70);
    const T = K.tube(sp, K.prof([[0, 0.12, 0.16], [0.1, 0.3, 0.5], [0.28, 0.42, 0.98], [0.45, 0.42, 0.98], [0.56, 0.34, 0.62], [0.66, 0.22, 0.27], [0.82, 0.11, 0.14], [1, 0.08, 0.09]]));
    // tail, back and belly fins
    const tl = T.at(1, 0), sq = 0.75 + 0.25 * Math.cos(t * 3.2 + ph); for (const s of [-1, 1]) K.fin([T.at(0.98, s * 0.9), T.at(1, s * 0.1)], K.curve([[tl[0] + 0.52 * sq, tl[1] + s * 0.52], [tl[0] + 0.42 * sq, tl[1] + s * 0.3], [tl[0] + 0.24 * sq, tl[1] + s * 0.04]], 10), { c: C, c2: E, n: 10, fill: 0.24, sag: 0.12, bands: 3 });
    K.fin(T.edge(-1, 0.44, 0.62), K.curve([[0.05, -1.12 + b], [0.3, -0.95 + b], [0.5, -0.6 + b]], 12), { c: C, c2: E, n: 10, fill: 0.2, bands: 3, bend: 0.04 }); K.shape([T.at(0.36, -1), [-0.08, -1.18 + b], T.at(0.44, -1)], { sharp: true, c: E, fill: 0.45, ea: 0.9 }); K.tag('DORSAL-BLADE', [-0.07, -1.05 + b]);
    K.fin(T.edge(1, 0.62, 0.86), K.curve([[0.45, 0.42 + b], [0.68, 0.36 + b], [0.86, 0.22 + b]], 12), { c: C, c2: E, n: 13, fill: 0.2, bands: 2 });
    K.shape(T.out, { sharp: true, c: C, c2: '120,150,255', fill: 0.42, fill2: 0.22, edge: E, ea: 0.95, bloom: 0.2, skin: { seed: 130, hue: 205, span: 90, speck: 120, motes: 12, twinkle: 7, rim: 0.8, angle: 1.57 } });
    // polished silver: tall mirror strips that flare as the light crosses them
    K.inside(T.out, () => {
      for (let i = 0; i < 30; i++) { const k = 0.12 + i * 0.026, f = Math.max(0, Math.sin(i * 0.7 - t * 1.6)) ** 4; K.line([T.at(k, -0.4), T.at(k + 0.01, 0.2), T.at(k - 0.005, 0.95)], 3.2, '225,240,255', 0.07 + 0.32 * f); K.line([T.at(k + 0.013, -0.4), T.at(k + 0.02, 0.2), T.at(k + 0.008, 0.95)], 0.7, E, 0.35); }
    }, true);
    K.scales(T, { n: 34, rows: 8, c: E, a: 0.17, k0: 0.14, k1: 0.98, s0: -0.9, s1: 0.75, gleam: 0.5 }); K.line(T.edge(-0.42, 0.13, 0.98, 40), 1.3, E, 0.55);
    K.spots(T, { n: 40, c: '90,110,200', a: 0.4, size: 0.03, seed: 131, s0: -0.95, s1: -0.45 });
    // light organs hang in tight groups, each a lens in a dark cup
    const org = (k, s, z, i) => { const p = T.at(k, s), a = 0.55 + 0.45 * Math.sin(t * 2.2 - i * 0.5); K.glow([p[0], p[1] + 0.05], 0.17, G, 0.42 * a); K.shape([[p[0] - z, p[1] - z * 1.9], [p[0] + z, p[1] - z * 1.9], [p[0] + z * 1.1, p[1] + z * 0.8], [p[0], p[1] + z * 1.5], [p[0] - z * 1.1, p[1] + z * 0.8]], { c: G, fill: 0.5, edge: E, ea: 0.9, bloom: 0, w: 0.8 }); K.dot([p[0], p[1] + z * 0.4], 1.7, '255,255,255', 0.5 + 0.5 * a); };
    for (let i = 0; i < 12; i++) org(0.16 + i * 0.031, 0.93, 0.024, i); for (let i = 0; i < 6; i++) org(0.18 + i * 0.045, 0.63, 0.02, i + 12); for (let i = 0; i < 6; i++) org(0.6 + i * 0.026, 0.85, 0.018, i + 18); for (let i = 0; i < 4; i++) org(0.84 + i * 0.03, 0.75, 0.014, i + 24);
    K.tag('VENTRAL-PHOTOPHORE', T.at(0.32, 0.93)); K.tag('CAUDAL-PHOTOPHORE', T.at(0.88, 0.7));
    // pectoral fin
    const pf = T.at(0.26, 0.42), pa = 0.35 + 0.25 * Math.sin(t * 4), f = K.frame(pf[0], pf[1], pa, 0.62); K.fin(f([[0, -0.05], [0, 0.08]]), f([[0.85, -0.42], [1, -0.1], [0.72, 0.25]]), { c: E, n: 9, fill: 0.2, bands: 3, ray: 0.6 }); K.tag('PECTORAL-FIN', f([0.7, -0.1]));
    // steep jaw, gill cover
    K.lines([[[-1.05, -0.24 + b], [-0.98, 0.0 + b], [-0.83, 0.26 + b]], [[-1.02, -0.3 + b], [-0.92, -0.02 + b], [-0.76, 0.2 + b]]], 1.6, E, 0.8); K.teeth([[-1.03, -0.2 + b], [-0.95, 0.04 + b], [-0.83, 0.22 + b]], 10, 0.035, 1); K.lines([T.edge(1, 0.02, 0.16), [T.at(0.2, -0.6), T.at(0.235, 0.1), T.at(0.18, 0.6)], [T.at(0.21, -0.5), T.at(0.25, 0.1), T.at(0.2, 0.55)]], 1, E, 0.6); K.tag('MOUTH', [-0.98, 0 + b]);
    // tubular eye pointing at the surface, with a yellow lens
    const ey = [-0.74, -0.42 + b]; K.shape([[ey[0] - 0.15, ey[1] + 0.2], [ey[0] - 0.17, ey[1] - 0.02], [ey[0] - 0.1, ey[1] - 0.17], [ey[0] + 0.1, ey[1] - 0.17], [ey[0] + 0.17, ey[1] - 0.02], [ey[0] + 0.15, ey[1] + 0.2]], { c: G, fill: 0.35, edge: E, ea: 0.9 }); K.eye([ey[0], ey[1] - 0.04], 0.125, { c: '255,225,120', glow: 0.55 }); K.lines([[[ey[0] - 0.14, ey[1] + 0.12], [ey[0], ey[1] + 0.16], [ey[0] + 0.14, ey[1] + 0.12]]], 0.8, E, 0.6); K.tag('TUBULAR-EYE', ey); K.tag('SILVER-FLANK', T.at(0.45, 0.2));
    K.motes(24, [-1.4, -1.3, 1.6, 1.2], C, { seed: 27 });
  }));
})(typeof window !== 'undefined' ? window.Specimen : null);
