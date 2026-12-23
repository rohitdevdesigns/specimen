/*! Specimen creature: bloody-belly. Part of Specimen (https://github.com/rohitdevdesigns/specimen), MIT License, Copyright (c) 2026 Rohit Kumar. Loaded by specimen-scan.js. */
(function (S) {
  if (!S) return;
  // Bloody-belly comb jelly: deep red lobes round an opaque gut, outlined by sparkling combs
  S.define('bloody-belly', ({ creature, TAU, lerp, clamp01, frac, hash }) => creature('LAMPOCTEIS', [-1.2, -1.3, 1.2, 1.2], (K, t, ph) => {
    const R = '255,70,85', P = '255,160,170', pu = Math.sin(t * 1.3 + ph) * 0.03;
    K.glow([0, 0], 1.7, '255,40,70', 0.16);
    const rainbow = (h) => [0, 120, 240].map((d) => Math.round(155 + 100 * Math.cos(((h - d) * Math.PI) / 180))).join();
    const comb = (line, n, off) => { for (let i = 0; i < n; i++) { const k = i / (n - 1), p = K.along(line, k), q = K.along(line, Math.min(1, k + 0.01)), h = Math.atan2(q[1] - p[1], q[0] - p[0]) + Math.PI / 2, a = 0.35 + 0.65 * Math.max(0, Math.sin(i * 0.5 - t * 6 + off)) ** 2, c = rainbow(i * 11 + t * 140 + off * 50); K.line([[p[0] - Math.cos(h) * 0.028, p[1] - Math.sin(h) * 0.028], [p[0] + Math.cos(h) * 0.028, p[1] + Math.sin(h) * 0.028]], 1.9, c, a); if (i % 6 === 0) K.glow(p, 0.1, c, a * 0.4); } };
    const half = (s) => K.curve([[0, -1.12], [s * 0.36, -1.08], [s * 0.72, -0.72], [s * (0.86 + pu), -0.1], [s * (0.84 + pu * 2), 0.52], [s * 0.6, 1.06], [s * 0.3, 1.1], [s * 0.14, 0.72], [0, 0.5]], 50);
    const body = [...half(1), ...half(-1).reverse()];
    K.shape(body, { sharp: true, c: R, c2: '200,30,90', fill: 0.36, fill2: 0.22, edge: P, ea: 0.8, bloom: 0.2, skin: { seed: 76, hue: 350, span: 30, speck: 160, motes: 20, twinkle: 6, glow: 0.12, angle: 0.9 } });
    K.inside(body, () => {
      K.lines(Array.from({ length: 34 }, (_, i) => { const y = -1.05 + i * 0.066, w = 0.88 * Math.sqrt(Math.max(0, 1 - ((y + 0.05) / 1.25) ** 2)); return [[-w, y - 0.05], [-w * 0.5, y + 0.03], [0, y + 0.05], [w * 0.5, y + 0.03], [w, y - 0.05]]; }), 0.5, P, 0.16);
      // branching canals feeding the lobes
      for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const y = -0.5 + i * 0.2, p = [[s * 0.16, y], [s * 0.42, y + 0.1 + 0.03 * Math.sin(t + i)], [s * 0.76, y + 0.05]]; K.line(p, 0.9, P, 0.4); K.lines([0.3, 0.5, 0.7, 0.88].map((k, j) => { const b = K.along(p, k); return [b, [b[0] + s * 0.06, b[1] + (j % 2 ? 0.09 : -0.09)], [b[0] + s * 0.11, b[1] + (j % 2 ? 0.12 : -0.13)]]; }), 0.5, P, 0.32); }
    }, true);
    // the opaque red gut that hides glowing prey
    const gut = K.tube(K.curve([[0, -0.85], [0.04, -0.4], [-0.03, 0.1], [0, 0.6]], 30), (k) => 0.07 + 0.2 * Math.sin(Math.PI * k ** 0.8) + 0.012 * Math.sin(k * 34 + t), { c: '255,35,50', fill: 0.75, ea: 0.9, edge: '255,150,130', skin: { seed: 77, hue: 5, span: 20, speck: 60, motes: 10 } });
    K.form(gut, '255,190,170', 0.4, { n: 20, bow: 0.03 });
    for (let i = 0; i < 6; i++) K.glow(gut.at(frac(i / 6 + t * 0.05), 0.5 * Math.sin(i * 3)), 0.09, '120,220,255', 0.35 * Math.max(0, Math.sin(t * 2 + i * 2)));
    // comb rows down each side and over the crown
    for (const s of [-1, 1]) {
      comb(K.curve([[s * 0.05, -1.08], [s * 0.4, -0.95], [s * 0.7, -0.5], [s * 0.78, 0.1], [s * 0.72, 0.6]], 50), 52, s);
      comb(K.curve([[s * 0.03, -1.05], [s * 0.2, -0.85], [s * 0.38, -0.4], [s * 0.4, 0.15], [s * 0.32, 0.5]], 50), 44, 2 + s);
      // auricles: paddles that beat food toward the mouth
      const a = 0.35 * Math.sin(t * 2.4 + s), f = K.frame(s * 0.25, 0.56, Math.PI / 2 - s * (0.35 + a * 0.4), 0.55, 0.55);
      K.shape(f([[0, -0.1], [0.5, -0.16], [1, 0], [0.5, 0.16], [0, 0.1]]), { c: P, fill: 0.25, ea: 0.7 }); comb(f([[0, 0.1], [0.5, 0.16], [1, 0]]), 16, 4);
      K.lines(Array.from({ length: 9 }, (_, i) => f([[0.1 + i * 0.1, -0.12], [0.14 + i * 0.1, 0.12]])), 0.5, '255,220,220', 0.35);
      if (s > 0) K.tag('AURICLE', f([0.7, 0]));
    }
    K.glow([0, -1.13], 0.16, '255,240,220', 0.7); K.dot([0, -1.13], 2.6, '255,255,255', 1);
    K.tag('COMB-ROW', [0.72, -0.45]); K.tag('RED-GUT', gut.at(0.5, 0)); K.tag('STATOCYST', [0, -1.13]); K.tag('ORAL-LOBE', [-0.62, 0.75]); K.tag('CANAL', [-0.5, 0.1]);
    K.motes(22, [-1.2, -1.4, 1.2, 1.4], P, { seed: 10 });
  }));
})(typeof window !== 'undefined' ? window.Specimen : null);
