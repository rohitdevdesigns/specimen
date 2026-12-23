/*! Specimen creature: lanternshark. Part of Specimen (https://github.com/rohitdevdesigns/specimen), MIT License, Copyright (c) 2026 Rohit Kumar. Loaded by specimen-scan.js. */
(function (S) {
  if (!S) return;
  // Lanternshark: a pocket-sized dark shark, belly washed in blue light, with huge green eyes
  S.define('lanternshark', ({ creature, TAU, lerp, clamp01, frac, hash }) => creature('ETMOPTERUS', [-1.95, -0.85, 2.05, 0.9], (K, t, ph) => {
    const C = '90,120,215', E = '185,215,255', G = '90,220,255', wag = (k) => 0.1 * k * k * Math.sin(t * 2.2 - k * 3 + ph);
    K.glow([0, 0.25], 1.8, '60,150,255', 0.17);
    const sp = Array.from({ length: 81 }, (_, i) => { const k = i / 80; return [-1.6 + k * 2.8, -0.02 + 0.06 * Math.sin(k * 3) * -1 + wag(k)]; }), T = K.tube(sp, K.prof([[0, 0.03, 0.03], [0.05, 0.12, 0.1], [0.16, 0.2, 0.19], [0.34, 0.27, 0.27], [0.55, 0.21, 0.22], [0.78, 0.1, 0.11], [0.93, 0.055, 0.06], [1, 0.06, 0.06]]));
    const fin = (b0, b1, tips, o) => K.fin([b0, b1], K.curve(tips, 12), { c: C, c2: E, n: 11, fill: 0.34, bands: 3, sag: 0.02, ray: 0.35, ea: 0.75, ...o });
    // tail with a long upper lobe
    const e = T.at(1, 0), a = T.dir(1), F = K.frame(e[0], e[1], a, 1); fin(T.at(0.92, -1), T.at(1, 0.6), F([[0.62, -0.62], [0.66, -0.46], [0.4, -0.22], [0.24, -0.02]])); fin(T.at(0.95, 0.2), T.at(0.92, 1), F([[0.24, -0.02], [0.26, 0.16], [0.12, 0.3]])); K.tag('CAUDAL-FIN', F([0.5, -0.45]));
    // far pectoral, dorsal fins each with a glowing guard spine
    fin(T.at(0.3, 0.7), T.at(0.38, 0.9), [[-0.38, 0.62], [-0.22, 0.62], [-0.35, 0.36]], { fill: 0.12, ea: 0.3 });
    for (const [k, h, l] of [[0.36, 0.3, 0.3], [0.72, 0.36, 0.32]]) { const p = T.at(k, -1), q = T.at(k + 0.1, -1); fin(p, q, [[p[0] + l * 0.75, p[1] - h], [p[0] + l * 1.15, p[1] - h * 0.8], [q[0] + 0.12, q[1] - 0.03]]); K.shape([[p[0] - 0.04, p[1] + 0.01], [p[0] + l * 0.42, p[1] - h * 0.98], [p[0] + 0.03, p[1]]], { sharp: true, c: G, fill: 0.75, edge: '235,255,255', ea: 1, bloom: 0.15 }); K.glow([p[0] + 0.05, p[1] - 0.1], 0.18, G, 0.4 + 0.15 * Math.sin(t * 2)); if (k < 0.5) K.tag('DORSAL-SPINE', [p[0] + l * 0.3, p[1] - h * 0.7]); }
    fin(T.at(0.6, 0.95), T.at(0.7, 0.95), [[0.25, 0.42], [0.38, 0.42], [0.5, 0.2]]);
    K.shape(T.out, { sharp: true, c: C, c2: G, fill: 0.36, fill2: 0.34, edge: E, ea: 0.85, bloom: 0.2, skin: { seed: 135, hue: 215, span: 40, speck: 200, motes: 12, twinkle: 5, angle: 0.25 } });
    K.form(T, E, 0.13, { n: 40, bow: 0.01 }); K.scales(T, { n: 70, rows: 11, c: E, a: 0.1, k0: 0.12, k1: 0.98, s0: -0.95, s1: 0.4, gleam: 0.35 });
    // thousands of pinprick photophores massed on the belly and in flank marks
    for (let i = 0; i < 330; i++) { const k = 0.04 + 0.92 * hash(i, 1), s = 0.42 + 0.55 * Math.sqrt(hash(i, 2)), a2 = 0.35 + 0.6 * Math.max(0, Math.sin(t * 1.8 - k * 9 + hash(i, 3) * 2)); K.dot(T.at(k, s), 0.95, i % 6 ? G : '235,255,255', a2); } for (let i = 0; i < 9; i++) K.glow(T.at(0.1 + i * 0.1, 0.85), 0.24, G, 0.22 + 0.1 * Math.sin(t * 1.8 - i));
    for (const [k0, k1, s] of [[0.56, 0.72, 0.15], [0.84, 0.96, 0]]) { const m = K.curve([T.at(k0, s + 0.3), T.at((k0 + k1) / 2, s), T.at(k1, s - 0.1)], 14); K.line(m, 4, G, 0.3); K.line(m, 1.3, '225,255,255', 0.8); } K.tag('FLANK-MARK', T.at(0.65, 0.1));
    K.line(T.edge(-0.1, 0.2, 0.98, 40), 1, E, 0.5); K.tag('LATERAL-LINE', T.at(0.48, -0.1));
    // gill slits, near pectoral
    K.lines([0, 1, 2, 3, 4].map((i) => [T.at(0.235 + i * 0.014, 0.0), T.at(0.245 + i * 0.014, 0.25), T.at(0.235 + i * 0.014, 0.55)]), 1.4, '225,240,255', 0.75); K.tag('GILL-SLIT', T.at(0.265, 0.25));
    fin(T.at(0.3, 0.55), T.at(0.385, 0.75), [[-0.72 + 0.03 * Math.sin(t), 0.66], [-0.5, 0.74], [-0.38, 0.48]], { fill: 0.42 }); K.tag('PECTORAL-FIN', [-0.6, 0.6]);
    // mouth, saw teeth, nostril and the great green eye
    const m = K.curve([T.at(0.055, 0.75), T.at(0.1, 0.45), T.at(0.155, 0.62)], 14); K.line(m, 1.5, E, 0.85); K.teeth(m, 13, 0.03, 1); K.dot(T.at(0.035, 0.3), 1.8, E, 0.8); K.lines([[T.at(0.03, 0.4), T.at(0.045, 0.1)]], 0.9, E, 0.7);
    const ey = T.at(0.12, -0.18); K.shape(K.ring(ey[0], ey[1], 0.105, 0.075, 18, null, 0.1), { c: '130,255,170', fill: 0.45, edge: '225,255,235', ea: 0.95, bloom: 0.15 }); K.eye(ey, 0.07, { c: '120,255,160', glow: 0.7 }); K.tag('EYE', ey); K.tag('PHOTOPHORE-BELLY', T.at(0.42, 0.85));
    K.motes(26, [-1.8, -1, 2, 1], G, { seed: 29 });
  }));
})(typeof window !== 'undefined' ? window.Specimen : null);
