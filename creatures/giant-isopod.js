/*! Specimen creature: giant-isopod. Part of Specimen (https://github.com/rohitdevdesigns/specimen), MIT License, Copyright (c) 2026 Rohit Kumar. Loaded by specimen-scan.js. */
(function (S) {
  if (!S) return;
  // Giant isopod: overlapping pale plates, triangular mirror eyes, and seven pairs of clinging legs
  S.define('giant-isopod', ({ creature, TAU, lerp, clamp01, frac, hash }) => creature('BATHYNOMUS', [-2.05, -0.8, 1.75, 0.9], (K, t, ph) => {
    const C = '215,195,255', E = '250,240,255', fx = 0.05 * Math.sin(t * 0.7 + ph);
    K.glow([0, 0], 1.8, '170,140,255', 0.12);
    const T = K.tube(K.curve([[-1.15, 0.12], [-0.6, -0.02], [0, -0.08], [0.6, 0 - fx], [1.2, 0.2 - fx]], 60), K.prof([[0, 0.1, 0.12], [0.08, 0.27, 0.2], [0.3, 0.47, 0.25], [0.55, 0.5, 0.26], [0.78, 0.38, 0.22], [1, 0.16, 0.12]]));
    // antennae
    for (const [y, a, l] of [[0, 0.35, 1.0], [0.06, 0.15, 0.85]]) { const p = K.strand([-1.12, 0.1 + y], Math.PI + a, l, { amp: 0.25, freq: 4, speed: 1, ph: y * 20, curl: 0.9, w0: 0.024, w1: 0.004, c: C, edge: E, a: 0.45, ea: 0.7 }); K.lines(p.filter((_, i) => i % 1 === 0 && i > 1).map((q) => [[q[0], q[1] - 0.012], [q[0], q[1] + 0.012]]), 0.6, E, 0.5); if (!y) K.tag('ANTENNA', p[14]); }
    // legs, far side then near side, stepping in a wave
    for (const far of [1, 0]) for (let i = 0; i < 7; i++) {
      const p = T.at(0.17 + i * 0.085, 0.75), z = t * 1.8 - i * 0.8 + far * 1.6, s = 0.07 * Math.sin(z), l = 0.06 * Math.max(0, Math.cos(z)), d = i < 3 ? -1 : 1;
      K.leg([[p[0] + far * 0.06, p[1]], [p[0] + d * 0.1, p[1] + 0.2 - l], [p[0] + d * 0.04 + s, p[1] + 0.4 - l], [p[0] - 0.05 + s * 1.5, p[1] + 0.56 - l * 2]], 0.042, 0.014, { c: C, edge: E, a: far ? 0.16 : 0.42, spines: 3, claw: 0.06 }); if (!far && i === 3) K.tag('PEREOPOD', [p[0] + d * 0.04 + s, p[1] + 0.4]);
    }
    // swimming plates under the tail
    for (let i = 0; i < 5; i++) { const p = T.at(0.76 + i * 0.04, 0.9), f = K.frame(p[0], p[1], 1.2 + 0.3 * Math.sin(t * 4 - i * 0.8), 0.26); K.shape(f([[0, -0.2], [0.7, -0.25], [1, 0], [0.7, 0.25], [0, 0.2]]), { c: '190,220,255', fill: 0.18, ea: 0.5, bloom: 0 }); K.lines([0, 1, 2, 3, 4].map((j) => f([[0.1, -0.15 + j * 0.075], [0.9, -0.14 + j * 0.07]])), 0.5, E, 0.35); if (i === 2) K.tag('PLEOPOD-GILL', f([0.7, 0])); }
    K.shape(T.out, { sharp: true, c: C, c2: '150,130,240', fill: 0.35, edge: E, ea: 0.8, bloom: 0.18, skin: { seed: 92, hue: 260, span: 40, speck: 180, motes: 8 } });
    // fourteen armour plates drawn from tail to head so each laps the one behind
    for (let i = 12; i >= 0; i--) {
      const big = i < 7, k = big ? 0.13 + i * 0.088 : 0.75 + (i - 7) * 0.033, w = big ? 0.105 : 0.045, lo = big ? 1.35 : 1.15;
      const pl = [...T.edge(-1.05, k, k + w, 6), T.at(k + w + 0.016, -0.4), T.at(k + w + 0.01, 0.3), T.at(k + w * 0.9, lo), T.at(k + w * 0.35, lo + 0.08), T.at(k - 0.005, 0.7), T.at(k + 0.012, 0), T.at(k + 0.01, -0.5)];
      K.shape(pl, { c: C, c2: '160,140,250', fill: 0.26, edge: E, ea: 0.75, bloom: 0.04 });
      K.lines([0.25, 0.5, 0.78].map((d) => [-0.95, -0.4, 0.2, 0.9].map((s) => T.at(k + w * d + 0.014 * (1 - s * s), s))).concat([[T.at(k + 0.01, 0.5), T.at(k + w, 0.52)]]), 0.5, E, 0.28);
      if (big) for (let j = 0; j < 12; j++) K.dot(T.at(k + w * (0.2 + 0.7 * hash(j, i)), -0.9 + 1.7 * hash(j, i + 20)), 0.9, '255,255,255', 0.15 + 0.35 * hash(j, i + 40));
      K.line(T.edge(-0.8, k + w * 0.15, k + w * 0.8, 4), 1.6, '255,255,255', 0.25 + 0.3 * Math.max(0, Math.sin(t * 1.2 - i * 0.5)));
      if (i === 3) K.tag('PEREON-PLATE', T.at(k + w / 2, -0.5));
    }
    // tail shield with its row of spines, and the side rudders
    const f = K.frame(...T.at(1, 0), 0.32 - fx, 1), sd = f([[-0.06, -0.2], [0.24, -0.17], [0.44, -0.03], [0.44, 0.06], [0.22, 0.15], [-0.06, 0.13]]); K.shape(f([[0.0, 0.08], [0.32, 0.12], [0.48, 0.24], [0.22, 0.26], [0, 0.17]]), { c: C, fill: 0.25, edge: E, ea: 0.6 });
    K.shape(sd, { c: C, fill: 0.4, edge: E, ea: 0.85 }); K.teeth(f([[0.28, -0.155], [0.44, -0.02], [0.4, 0.09]]), 7, 0.055, -1, { c: E }); K.lines([-0.12, -0.05, 0.02, 0.08].map((y) => f([[-0.02, y], [0.2, y], [0.38, y * 0.5]])), 0.6, E, 0.35); K.tag('TAIL-SHIELD', f([0.25, 0]));
    // head, mouthparts and the glittering compound eye
    const hd = [...T.edge(-1.02, 0, 0.13, 6), T.at(0.15, -0.2), T.at(0.13, 0.9), T.at(0.05, 1.1), T.at(0, 0.6)]; K.shape(hd, { c: C, fill: 0.4, edge: E, ea: 0.9 });
    const ey = [T.at(0.045, -0.75), T.at(0.125, -0.55), T.at(0.1, 0.15)]; K.shape(ey, { sharp: true, c: '150,235,255', fill: 0.75, ea: 1, bloom: 0.2 });
    K.inside(ey, () => { for (let i = 0; i < 60; i++) { const p = [ey[0][0] + (i % 10) * 0.018 + ((i / 10) | 0) % 2 * 0.009, ey[0][1] + ((i / 10) | 0) * 0.035]; K.lines([K.ring(p[0], p[1], 0.01, 0.015, 6)], 0.5, '20,40,70', 0.8, { closed: true }); K.dot(p, 0.6, '255,255,255', 0.4 + 0.6 * Math.max(0, Math.sin(t * 2 + i))); } }, true);
    K.glow(ey[1], 0.22, '140,230,255', 0.45); K.tag('MIRROR-EYE', T.at(0.095, -0.4));
    for (let i = 0; i < 4; i++) K.leg([T.at(0.03 + i * 0.022, 0.9), [T.at(0.03 + i * 0.022, 0.9)[0] - 0.05, T.at(0.03, 0.9)[1] + 0.12], [T.at(0.03 + i * 0.02, 0.9)[0] - 0.01 + 0.02 * Math.sin(t * 4 + i), T.at(0.03, 0.9)[1] + 0.2]], 0.02, 0.01, { c: C, edge: E }); K.tag('MAXILLIPED', [T.at(0.05, 0.9)[0] - 0.03, T.at(0.03, 0.9)[1] + 0.15]);
    K.motes(26, [-1.9, -0.9, 1.6, 1.0], C, { seed: 16 });
  }));
})(typeof window !== 'undefined' ? window.Specimen : null);
