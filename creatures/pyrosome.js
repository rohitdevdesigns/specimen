/*! Specimen creature: pyrosome. Part of Specimen (https://github.com/rohitdevdesigns/specimen), MIT License, Copyright (c) 2026 Rohit Kumar. Loaded by specimen-scan.js. */
(function (S) {
  if (!S) return;
  // Pyrosome: a hollow, bumpy tube of thousands of animals, blue-green light sweeping down its length
  S.define('pyrosome', ({ creature, TAU, lerp, clamp01, frac, hash }) => creature('PYROSOMA ATLANTICUM', [-1.9, -0.95, 2.2, 0.85], (K, t, ph) => {
    const C = '110,235,235', E = '215,255,250', G = '90,255,200', V = '170,150,255';
    K.glow([0, 0], 2.0, '70,220,220', 0.14);
    const T = K.tube(K.curve([[-1.75, 0.3], [-0.9, 0.12 + 0.06 * Math.sin(t * 0.7)], [0, -0.05], [0.9, -0.1 + 0.06 * Math.sin(t * 0.7 + 1)], [1.65, -0.32]], 70), (k) => 0.06 + 0.4 * (0.28 + 0.72 * k) * Math.min(1, k * 7) ** 0.5 + 0.012 * Math.sin(k * 90));
    const wv = (k) => Math.max(0, Math.sin(k * 6 - t * 1.9 + ph)) ** 3;
    K.shape(T.out, { sharp: true, c: C, c2: V, side: 1, fill: 0.2, edge: E, ea: 0.6, bloom: 0.2, skin: { seed: 120, hue: 170, span: 80, speck: 60, motes: 26, twinkle: 8 } });
    for (let i = 0; i < 8; i++) { const k = 0.08 + i * 0.12; K.glow(T.at(k, 0), 0.5, G, 0.3 * wv(k)); }
    // zooids: each a tiny barrel with a mouth outside, a pair of light organs and a gill basket
    for (let i = 0; i < 40; i++) for (let j = 0; j < 9; j++) {
      const k = 0.035 + (i + (j % 2) / 2) * 0.0238, s = Math.sin(((j + 0.5) / 9 - 0.5) * Math.PI * 0.98), p = T.at(k, s), w = wv(k + 0.02 * s), q = T.w(k) * 0.15 * (0.55 + 0.45 * Math.cos((s * Math.PI) / 2)), a = 0.22 + 0.5 * w;
      K.shape(K.ring(p[0], p[1], 0.024 + q * 0.12, q + 0.008, 8, null, T.dir(k)), { c: w > 0.4 ? G : C, fill: a * 0.45, edge: E, ea: a, bloom: 0, w: 0.6 });
      K.dot(p, 0.8 + 1.5 * w, w > 0.3 ? '235,255,240' : V, 0.35 + 0.6 * w); if (w > 0.55 && (i + j) % 5 === 0) K.glow(p, 0.11, G, 0.35 * w);
    }
    // finger-like bumps along the silhouette
    for (const s of [-1, 1]) K.lines(Array.from({ length: 44 }, (_, i) => { const k = 0.03 + i * 0.0218, b = T.at(k, s), b2 = T.at(k + 0.012, s), l = 1 + (0.035 + 0.025 * hash(i, s + 3)) / T.w(k); return [b, T.at(k + 0.003, s * l), T.at(k + 0.01, s * l), b2]; }), 1, E, 0.6);
    // open end: a ring you can see down
    const h = T.dir(1), e = T.at(1, 0), mw = T.w(1); K.shape(K.ring(e[0], e[1], mw * 0.32, mw * 1.02, 40, (a) => 1 + 0.025 * Math.sin(a * 20), h), { c: V, fill: 0.3, edge: E, ea: 0.95, bloom: 0.18 }); for (let i = 1; i < 5; i++) K.lines([K.ring(e[0] - Math.cos(h) * i * 0.035, e[1] - Math.sin(h) * i * 0.035, mw * 0.32 * (1 - i * 0.17), mw * (1 - i * 0.17), 26, null, h)], 0.8, i % 2 ? G : C, 0.55 - i * 0.08, { closed: true });
    for (let i = 0; i < 30; i++) { const a = (i / 30) * TAU, x = Math.cos(a) * mw * 0.32, y = Math.sin(a) * mw; K.dot([e[0] + x * Math.cos(h) - y * Math.sin(h), e[1] + x * Math.sin(h) + y * Math.cos(h)], 1.4, '255,255,255', 0.5 + 0.4 * Math.sin(t * 3 + i)); }
    for (let i = 0; i < 12; i++) { const k = frac(i / 12 + t * 0.3); K.dot([e[0] + 0.1 + k * 0.45, e[1] - k * 0.12 + 0.3 * mw * Math.sin(i * 4)], 1.1, E, 0.6 * Math.sin(Math.PI * k)); }
    K.tag('ZOOID', T.at(0.4, -0.3)); K.tag('CLOSED-END', T.at(0.01, 0)); K.tag('COMMON-CLOACA', e); K.tag('LIGHT-WAVE', T.at(frac((t * 1.9 - ph + 1.57) / TAU) * 1.047, 0.3)); K.tag('TEST-PROCESS', T.at(0.65, 1.1)); K.tag('INNER-CAVITY', T.at(0.8, 0.1));
    K.motes(26, [-2, -1, 2, 1], G, { seed: 26 });
  }));
})(typeof window !== 'undefined' ? window.Specimen : null);
