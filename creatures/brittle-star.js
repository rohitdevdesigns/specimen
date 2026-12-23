/*! Specimen creature: brittle-star. Part of Specimen (https://github.com/rohitdevdesigns/specimen), MIT License, Copyright (c) 2026 Rohit Kumar. Loaded by specimen-scan.js. */
(function (S) {
  if (!S) return;
  // Brittle star: a small jewelled disc with five banded, spiny arms that whip and glow in pulses
  S.define('brittle-star', ({ creature, TAU, lerp, clamp01, frac, hash }) => creature('OPHIOTHRIX', [-1.85, -1.9, 1.85, 1.65], (K, t, ph) => {
    const C = '255,150,230', E = '255,225,250', G = '150,255,190';
    K.glow([0, 0], 1.7, '255,90,200', 0.12);
    for (let a = 0; a < 5; a++) {
      const h = (a / 5) * TAU - Math.PI / 2 + 0.06 * Math.sin(t * 0.5), p = K.strand([Math.cos(h) * 0.2, Math.sin(h) * 0.2], h, 1.62, { amp: 0.62, freq: 5.5, speed: 1.3, ph: a * 1.9 + ph, curl: 0.55 * Math.sin(t * 0.4 + a * 2), n: 60, w0: 0.001, w1: 0.001, a: 0, ea: 0 });
      const T = K.tube(p, (k) => 0.074 * (1 - k * 0.88), { c: C, fill: 0.36, edge: E, ea: 0.7, bloom: 0.08 }), sp = [], tf = [];
      // plates like vertebrae, spines in fans, tube feet between them
      for (let i = 0; i < 38; i++) { const k = 0.02 + i * 0.0255, w = T.w(k), pl = Math.max(0, Math.sin(k * 9 - t * 3.2 + a)) ** 5; K.shape([T.at(k, -0.95), T.at(k + 0.008, -0.4), T.at(k + 0.01, 0.4), T.at(k, 0.95), T.at(k + 0.02, 0.6), T.at(k + 0.026, 0), T.at(k + 0.02, -0.6)], { c: (i % 6) < 3 ? '255,120,200' : '190,120,255', fill: 0.45, edge: E, ea: 0.5, bloom: 0, w: 0.6 }); if (pl > 0.1) K.glow(T.at(k, 0), 0.12, G, 0.4 * pl); K.dot(T.at(k + 0.01, 0), 1.1 * (1.2 - k), G, 0.25 + 0.75 * pl); for (const s of [-1, 1]) { const b = T.at(k, s), d = T.dir(k); for (const q of [0.55, 0.95, 1.35]) { const l = (0.17 - 0.1 * k) * (0.8 + 0.2 * Math.sin(t * 2 + i + q)); sp.push([b, [b[0] + Math.cos(d + s * q) * l, b[1] + Math.sin(d + s * q) * l]]); } if (i % 2) tf.push([b, [b[0] + Math.cos(d + s * 1.9) * (0.07 + w * 0.3), b[1] + Math.sin(d + s * 1.9) * (0.07 + w * 0.3)]]); } }
      K.lines(sp, 0.75, E, 0.42); K.lines(tf, 1.2, '255,170,120', 0.45); for (const q of tf) K.dot(q[1], 0.9, '255,230,190', 0.8);
      if (a === 1) { K.tag('ARM-SPINE', T.at(0.4, -1.6)); K.tag('TUBE-FOOT', T.at(0.55, 1.6)); } if (a === 3) K.tag('ARM-PLATE', T.at(0.5, 0)); if (a === 0) K.tag('ARM-TIP', T.at(0.99, 0));
    }
    // disc: scalloped, with paired shields at each arm and a star of plates
    const disc = K.ring(0, 0, 0.32, 0.32, 50, (a) => 1 + 0.07 * Math.cos((a + Math.PI / 2) * 5) + 0.012 * Math.sin(t * 2)); K.shape(disc, { c: '200,110,255', c2: C, fill: 0.55, edge: E, ea: 0.95, bloom: 0.18, skin: { seed: 94, hue: 300, span: 60, speck: 90, motes: 6 } });
    for (let i = 0; i < 5; i++) { const h = (i / 5) * TAU - Math.PI / 2, f = K.frame(0, 0, h, 1); for (const s of [-1, 1]) K.shape(f([[0.16, s * 0.02], [0.3, s * 0.03], [0.29, s * 0.1], [0.2, s * 0.085]]), { c: '255,190,240', fill: 0.4, edge: E, ea: 0.75, bloom: 0 }); K.shape(f([[0.03, 0], [0.09, 0.035], [0.15, 0], [0.09, -0.035]]), { c: G, fill: 0.4, ea: 0.8, bloom: 0.04 }); const g = K.frame(0, 0, h + TAU / 10, 1); for (let j = 0; j < 9; j++) K.lines([g(K.ring(0.13 + (j % 3) * 0.06, (((j / 3) | 0) - 1) * 0.05, 0.022, 0.02, 7))], 0.6, E, 0.5, { closed: true }); }
    K.dot([0, 0], 3, '255,255,255', 0.9); K.glow([0, 0], 0.2, G, 0.35 + 0.2 * Math.sin(t * 2)); K.tag('CENTRAL-DISC', [0, 0]); K.tag('RADIAL-SHIELD', [0.24, 0.12]);
    K.motes(20, [-1.5, -1.5, 1.5, 1.5], C, { seed: 18 });
  }));
})(typeof window !== 'undefined' ? window.Specimen : null);
