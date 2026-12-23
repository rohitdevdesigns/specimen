/*! Specimen creature: giant-squid. Part of Specimen (https://github.com/rohitdevdesigns/specimen), MIT License, Copyright (c) 2026 Rohit Kumar. Loaded by specimen-scan.js. */
(function (S) {
  if (!S) return;
  // Giant squid: rust-red mantle, plate-sized eye, eight suckered arms and two enormously long clubs
  S.define('giant-squid', ({ creature, TAU, lerp, clamp01, frac, hash }) => creature('ARCHITEUTHIS', [-2.25, -1.35, 3.05, 1.45], (K, t, ph) => {
    const C = '255,130,100', E = '255,205,170', B = (x) => 0.05 * Math.sin(t * 1.2 + x * 1.6 + ph);
    K.glow([-0.6, 0], 1.9, '255,100,70', 0.12);
    // feeding tentacles reach right across, behind everything
    const club = (s) => {
      const sway = 0.12 * Math.sin(t * 0.8 + s), p = K.curve([[0.25, 0.03 * s], [0.9, s * 0.42 + sway * 0.4], [1.7, s * 0.6 - sway], [2.4, s * 0.38 + sway], [2.95, s * 0.52 + sway]], 60);
      const T = K.tube(p, (k) => 0.024 + (k > 0.8 ? 0.06 * Math.sin(((k - 0.8) / 0.2) * Math.PI) ** 0.8 : 0), { c: C, side: 1, fill: 0.4, edge: E, ea: 0.75, bloom: 0.06 });
      for (let i = 0; i < 14; i++) for (const q of [-0.35, 0.35]) { const b = T.at(0.82 + i * 0.012, q); K.lines([K.ring(b[0], b[1], 0.017, 0.017, 9)], 0.9, '255,245,235', 0.75, { closed: true }); K.dot(b, 0.6, '255,255,255', 0.6); }
      for (let i = 0; i < 20; i++) K.dot(T.at(0.1 + i * 0.035, 0.6), 1, '255,235,225', 0.45);
      K.form(T, E, 0.25, { n: 40, bow: 0.002, long: [0] }); return T;
    };
    const c1 = club(-1); club(1);
    const arms = [[-0.13, -0.75], [0.12, 0.72], [-0.1, -0.45], [0.1, 0.42], [-0.06, -0.2], [0.06, 0.2], [-0.02, -0.02], [0.03, 0.08]];
    arms.forEach(([y, a], i) => { const p = K.strand([0.14, y], a, 1.35 + 0.15 * (i % 3), { amp: 0.42, freq: 5, speed: 1.2, ph: i * 1.3, curl: a * 0.9, w0: 0.072, w1: 0.006, c: C, edge: E, a: 0.3, ea: 0.6, suckers: 26, side: a > 0 ? -1 : 1, n: 30 }); K.form(K.tube(p, (k) => 0.07 * (1 - k)), E, 0.22, { n: 22, bow: 0.006, long: [-0.3] }); if (i === 0) K.tag('ARM', p[18]); });
    // tail fins, small for its size
    for (const s of [-1, 1]) K.fin(K.curve([[-2.12, 0], [-1.85, s * 0.08], [-1.5, s * 0.16]], 12), K.curve([[-2.16, s * 0.02], [-2.0, s * (0.38 + 0.05 * Math.sin(t * 2.2))], [-1.68, s * (0.42 + 0.05 * Math.sin(t * 2.2 + 1))], [-1.45, s * 0.2]], 16), { c: C, c2: E, n: 16, fill: 0.3, sag: 0.02, bands: 4 });
    const M = K.tube(Array.from({ length: 61 }, (_, i) => { const x = -2.15 + i * 0.031; return [x, B(x) * 0.5]; }), (k) => 0.035 + 0.3 * Math.sin(Math.PI * clamp01(k * 0.62)) ** 0.8 * (1 + 0.04 * Math.sin(t * 1.6)), { c: C, c2: '190,60,90', fill: 0.4, edge: E, ea: 0.8, bloom: 0.14, skin: { seed: 78, hue: 12, span: 25, speck: 200, motes: 14, twinkle: 5, angle: 1.4 } });
    K.form(M, E, 0.2, { n: 34, bow: 0.02 });
    K.spots(M, { n: 130, c: '255,95,70', a: 0.34, size: 0.026, seed: 79, s0: -0.95, s1: 0.95 });
    K.line(M.edge(0, 0.04, 0.95, 40), 1.4, '255,230,205', 0.35); // the pen showing through
    K.lines([M.edge(-0.55, 0.12, 0.8), M.edge(0.55, 0.12, 0.8)], 0.7, E, 0.3);
    // head and siphon
    const H = K.tube(K.curve([[-0.42, 0], [-0.18, 0], [0.18, 0]], 20), (k) => 0.24 - 0.05 * k + 0.02 * Math.sin(k * 9), { c: C, fill: 0.42, edge: E, ea: 0.7, skin: { seed: 80, hue: 10, span: 20, speck: 60, motes: 4 } }); K.form(H, E, 0.25, { n: 9 });
    K.shape([[-0.5, 0.2], [-0.25, 0.23], [-0.1, 0.33], [-0.16, 0.42], [-0.4, 0.37]], { c: C, fill: 0.35, edge: E, ea: 0.7 }); K.lines([[[-0.4, 0.25], [-0.15, 0.36]], [[-0.42, 0.3], [-0.2, 0.39]]], 0.6, E, 0.4);
    K.motes(9, [-0.2, 0.3, 0.1, 0.75], '200,230,255', { seed: 11, rise: 0.2 });
    K.line(M.edge(1, 0.9, 1, 4).concat([[-0.32, 0]], M.edge(-1, 0.9, 1, 4).reverse()), 1.2, E, 0.5);
    K.eye([-0.12, -0.05], 0.135, { c: '255,215,130', glow: 0.5 });
    K.lines([K.ring(-0.12, -0.05, 0.2, 0.18, 24, (a) => 1 + 0.02 * Math.sin(a * 9))], 0.7, E, 0.45, { closed: true });
    K.tag('EYE', [-0.12, -0.05]); K.tag('MANTLE', M.at(0.5, -0.4)); K.tag('FIN', [-1.85, -0.35]); K.tag('SIPHON', [-0.15, 0.38]); K.tag('TENTACLE-CLUB', c1.at(0.9, 0)); K.tag('GLADIUS', M.at(0.25, 0)); K.tag('SUCKER-RING', c1.at(0.86, 0.4));
    K.motes(26, [-2.3, -1, 3, 1], '255,190,170', { seed: 12 });
  }));
})(typeof window !== 'undefined' ? window.Specimen : null);
