/*! Specimen creature: sperm-whale. Part of Specimen (https://github.com/rohitdevdesigns/specimen), MIT License, Copyright (c) 2026 Rohit Kumar. Loaded by specimen-scan.js. */
(function (S) {
  if (!S) return;
  // Sperm whale: a colossal square head, prune-wrinkled flanks and a slow beating fluke, clicking in the dark
  S.define('sperm-whale', ({ creature, TAU, lerp, clamp01, frac, hash }) => creature('PHYSETER', [-2.45, -1, 2.3, 0.85], (K, t, ph) => {
    const C = '135,170,215', E = '220,235,255', G = '130,220,255', bt = (k) => 0.17 * k * k * Math.sin(t * 1.05 - k * 1.6 + ph);
    K.glow([-0.3, 0], 2.0, '90,140,230', 0.13);
    // echolocation clicks fan out from the nose
    for (let i = 0; i < 4; i++) { const k = frac(t * 0.55 + i / 4), R0 = 0.15 + k * 0.75; K.line(Array.from({ length: 13 }, (_, j) => { const a = Math.PI + (j / 12 - 0.5) * 1.1; return [-1.75 + Math.cos(a) * R0, -0.05 + Math.sin(a) * R0]; }), 1.4, G, 0.5 * (1 - k) * Math.min(1, k * 6)); }
    const sp = Array.from({ length: 91 }, (_, i) => { const k = i / 90; return [-1.85 + k * 3.35, 0.02 + bt(k)]; }), T = K.tube(sp, K.prof([[0, 0.29, 0.13], [0.03, 0.37, 0.18], [0.12, 0.41, 0.2], [0.3, 0.42, 0.24], [0.42, 0.42, 0.42], [0.58, 0.36, 0.35], [0.76, 0.21, 0.19], [0.92, 0.075, 0.075], [1, 0.05, 0.05]]));
    // flukes, tilting with each stroke
    const e = T.at(1, 0), h = T.dir(1) + 0.25 * Math.cos(t * 1.05 - 1.6 + ph), F = K.frame(e[0], e[1], h, 1), fl = 0.3 + 0.12 * Math.cos(t * 1.05 + ph); for (const s of [1, -1]) K.fin(F([[-0.08, 0], [0.12, 0]]), F(K.curve([[0.2, s * fl * 0.6], [0.52, s * fl * 1.45], [0.6, s * fl * 1.5], [0.46, s * fl * 0.65], [0.27, 0]], 16)), { c: C, c2: E, n: 14, fill: s < 0 ? 0.42 : 0.26, bands: 4, sag: 0, ea: 0.85, skin: s < 0 ? { seed: 145, hue: 210, span: 30, speck: 50, motes: 2 } : null }); K.tag('FLUKE', F([0.42, -fl]));
    K.shape(T.out, { sharp: true, c: C, c2: '85,110,190', fill: 0.44, fill2: 0.26, edge: E, ea: 0.9, bloom: 0.2, skin: { seed: 146, hue: 212, span: 35, speck: 260, motes: 14, twinkle: 5, angle: 0.15 } });
    K.form(T, E, 0.1, { n: 34, bow: 0.012, long: [-0.8, -0.45, -0.05, 0.4, 0.75] });
    // corrugated skin behind the head
    K.lines(Array.from({ length: 17 }, (_, j) => Array.from({ length: 34 }, (_, i) => T.at(0.36 + i * 0.0172, lerp(-0.92, 0.88, j / 16) + 0.05 * Math.sin(i * 0.85 + j * 2.1)))), 0.8, E, 0.24); K.tag('WRINKLED-SKIN', T.at(0.56, -0.2));
    // the scanner sees through the head: spermaceti organ, junk with its lenses, skull
    const so = K.tube(T.edge(-0.42, 0.02, 0.3, 24), (k) => 0.05 + 0.15 * Math.sin(Math.PI * clamp01(0.12 + k * 0.8)), { c: '255,225,160', fill: 0.22, edge: '255,240,205', ea: 0.5, bloom: 0.1 }); K.form(so, '255,240,200', 0.25, { n: 14 }); for (let i = 0; i < 4; i++) K.glow(so.at(frac(i / 4 - t * 0.3), 0), 0.16, '255,225,150', 0.35); K.tag('SPERMACETI-ORGAN', so.at(0.5, 0)); K.lines(Array.from({ length: 8 }, (_, i) => [T.at(0.03 + i * 0.03, 0.08), T.at(0.045 + i * 0.03, 0.35), T.at(0.03 + i * 0.03, 0.75)]), 1.2, '255,235,190', 0.28);
    // old scars from squid suckers and rival teeth
    for (let i = 0; i < 15; i++) { const p = T.at(0.02 + 0.22 * hash(i, 3), -0.75 + 1.2 * hash(i, 4)), s = 0.018 + 0.022 * hash(i, 5); K.lines([K.ring(p[0], p[1], s, s * 0.9, 12)], 0.8, '255,255,255', 0.5, { closed: true }); } K.lines([0, 1, 2, 3, 4, 5].map((i) => [T.at(0.04 + i * 0.03, -0.7 + i * 0.1), T.at(0.1 + i * 0.03, -0.45 + i * 0.13)]), 0.8, '255,255,255', 0.4); K.tag('SQUID-SCAR', T.at(0.08, -0.3));
    // narrow jaw, peg teeth, eye
    const jw = 0.05 + 0.035 * Math.sin(t * 0.6), J = K.tube(K.curve([T.at(0.35, 0.75), [-1.05, 0.29 + jw], [-1.58, 0.21 + jw * 1.9]], 24), (k) => 0.062 * (1 - k * 0.55), { c: C, fill: 0.5, edge: E, ea: 0.95, bloom: 0.1 }); K.form(J, E, 0.3, { n: 14 }); K.line(T.edge(0.98, 0.05, 0.36), 1.5, E, 0.8); K.teeth(J.edge(-0.9, 0.2, 0.98), 17, 0.052, -1); K.tag('LOWER-JAW', J.at(0.6, 0)); const ey = T.at(0.36, 0.5); K.lines([K.ring(ey[0], ey[1], 0.075, 0.05, 16), K.ring(ey[0], ey[1], 0.1, 0.07, 16)], 0.7, E, 0.4, { closed: true }); K.eye(ey, 0.036, { c: '255,220,160' }); K.tag('EYE', ey);
    // pectoral fin, and the row of humps down the back
    const pf = T.at(0.42, 0.62), P = K.frame(pf[0], pf[1], 0.95 + 0.12 * Math.sin(t * 0.9), 0.52); K.fin(P([[0, -0.2], [0, 0.22]]), P(K.curve([[0.75, -0.3], [1.02, -0.05], [0.9, 0.28], [0.55, 0.36]], 12)), { c: C, c2: E, n: 11, fill: 0.42, sag: 0, bands: 3, ea: 0.85 }); K.tag('PECTORAL-FIN', P([0.6, 0])); K.shape([T.at(0.63, -0.95), T.at(0.68, -1.32), T.at(0.72, -1.25), T.at(0.76, -0.95)], { c: C, fill: 0.45, edge: E, ea: 0.9 }); for (let i = 0; i < 6; i++) K.shape([T.at(0.77 + i * 0.03, -0.95), T.at(0.785 + i * 0.03, -1.35), T.at(0.8 + i * 0.03, -0.95)], { c: C, fill: 0.4, edge: E, ea: 0.8, bloom: 0 }); K.tag('DORSAL-HUMP', T.at(0.69, -1.2));
    // blowhole, front left
    const bh = T.at(0.02, -0.96); K.shape(K.ring(bh[0], bh[1], 0.05, 0.022, 12, null, -0.5), { c: G, fill: 0.5, edge: E, ea: 0.95 }); for (let i = 0; i < 9; i++) { const k = frac(i / 9 + t * 0.22); K.lines([K.ring(bh[0] - 0.08 * k + 0.05 * Math.sin(i * 3 + t), bh[1] - 0.06 - k * 0.6, 0.012 + 0.02 * k, undefined, 9)], 0.8, G, 0.7 * (1 - k), { closed: true }); } K.tag('BLOWHOLE', bh);
    K.motes(26, [-2.2, -1, 2, 1], C, { seed: 32 });
  }));
})(typeof window !== 'undefined' ? window.Specimen : null);
