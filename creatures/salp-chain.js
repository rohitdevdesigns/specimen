/*! Specimen creature: salp-chain. Part of Specimen (https://github.com/rohitdevdesigns/specimen), MIT License, Copyright (c) 2026 Rohit Kumar. Loaded by specimen-scan.js. */
(function (S) {
  if (!S) return;
  // Salp chain: glassy barrels linked side by side in a slow spiral, each pumping in turn
  S.define('salp-chain', ({ creature, TAU, lerp, clamp01, frac, hash }) => creature('SALPA', [-2.05, -1.5, 2.25, 1.55], (K, t, ph) => {
    const C = '150,215,255', E = '225,245,255', O = '255,160,90', n = 13;
    K.glow([0, 0], 1.9, '100,170,255', 0.12);
    const sp = K.curve([[-1.55, 0.75], [-1.45, -0.35], [-0.75, -0.95], [0.05, -0.55], [0.2, 0.25], [0.75, 0.82], [1.4, 0.45], [1.6, -0.35]].map(([x, y], i) => [x + 0.05 * Math.sin(t * 0.5 + i), y + 0.07 * Math.sin(t * 0.6 + i * 1.1)]), 120), S = K.tube(sp, () => 0.1);
    K.lines([S.edge(-1, 0, 1, 80), S.edge(1, 0, 1, 80)], 0.9, C, 0.35);
    for (let i = 0; i < n; i++) {
      const k = (i + 0.5) / n, c = S.at(k), L = 0.27 + 0.11 * Math.sin(Math.PI * k), pu = Math.sin(t * 2.6 - i * 0.55), h = S.dir(k) + Math.PI / 2 - 0.35 + 0.05 * Math.sin(t + i), f = K.frame(c[0], c[1], h, L * 1.25);
      const T = K.tube(f([[-1, 0], [-0.5, 0], [0, 0], [0.5, 0], [1, 0]]).flatMap((q, j, a) => (j < 4 ? [0, 0.25, 0.5, 0.75].map((m) => [lerp(q[0], a[j + 1][0], m), lerp(q[1], a[j + 1][1], m)]) : [q])), (m) => L * (0.22 + 0.4 * Math.sin(Math.PI * m) ** 0.55) * (1 + 0.1 * pu * Math.sin(Math.PI * m)), { c: C, c2: '205,175,255', side: 1, fill: 0.15, edge: E, ea: 0.75, bloom: 0.1, skin: { seed: 106 + i, hue: 205, span: 90, speck: 26, motes: 5, twinkle: 2, glow: 0.2 } });
      // hoop muscles, gill bar slung through the middle, and the orange gut nucleus
      for (let j = 0; j < 6; j++) K.lines([0, 0.025].map((d) => [-0.97, -0.5, 0, 0.5, 0.97].map((s) => T.at(0.17 + j * 0.125 + d + 0.035 * (1 - s * s), s))), 0.9, E, 0.4 + 0.25 * pu);
      const g = [T.at(0.1, -0.5), T.at(0.45, 0.05), T.at(0.82, 0.55)]; K.line(g, 2.6, '255,225,210', 0.4); K.lines(Array.from({ length: 9 }, (_, j) => { const q = K.along(g, j / 8); return [[q[0] - 0.025, q[1] - 0.02], [q[0] + 0.025, q[1] + 0.02]]; }), 0.6, E, 0.5);
      const nu = T.at(0.8, 0.5); K.glow(nu, 0.17, O, 0.45); K.shape(K.ring(nu[0], nu[1], L * 0.17, L * 0.14, 12), { c: O, fill: 0.75, edge: '255,230,180', ea: 0.9, bloom: 0.08 }); K.lines([K.ring(nu[0], nu[1], L * 0.08, L * 0.07, 9)], 0.7, '255,245,215', 0.7, { closed: true });
      K.shape(K.ring(...T.at(0.02, 0), L * 0.09, L * 0.24, 14, null, h), { c: C, fill: 0.2, edge: E, ea: 0.8, bloom: 0 }); const gd = T.at(0.18, -0.55); K.dot(gd, 1.8, '255,120,130', 0.9);
      if (pu > 0.2) for (let j = 0; j < 4; j++) K.dot(f([1.05 + 0.14 * j + 0.1 * pu, 0.1 * Math.sin(j * 3 + i)]), 0.9, '255,255,255', 0.5 * pu);
      // links to the next animal
      if (i < n - 1) for (const s of [-0.6, 0.6]) { const a = S.at(k + 0.022, s), b = S.at(k + 1 / n - 0.022, s); K.line([a, b], 1.5, E, 0.55); K.dot(a, 1.3, '255,255,255', 0.7); }
      if (i === 6) { K.tag('MUSCLE-HOOP', T.at(0.4, -0.6)); K.tag('GUT-NUCLEUS', nu); K.tag('GILL-BAR', K.along(g, 0.4)); } if (i === 3) { K.tag('ORAL-SIPHON', T.at(0.02, 0)); K.tag('STOLON-LINK', S.at(k + 0.5 / n, 0)); } if (i === 9) K.tag('GANGLION', gd);
    }
    K.motes(28, [-1.8, -1.3, 1.8, 1.2], C, { seed: 25 });
  }));
})(typeof window !== 'undefined' ? window.Specimen : null);
