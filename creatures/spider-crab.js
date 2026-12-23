/*! Specimen creature: spider-crab. Part of Specimen (https://github.com/rohitdevdesigns/specimen), MIT License, Copyright (c) 2026 Rohit Kumar. Loaded by specimen-scan.js. */
(function (S) {
  if (!S) return;
  // Japanese spider crab: a small knobbly shell carried on ten enormously long jointed legs
  S.define('spider-crab', ({ creature, TAU, lerp, clamp01, frac, hash }) => creature('MACROCHEIRA', [-1.9, -1.2, 1.9, 1.45], (K, t, ph) => {
    const C = '255,130,80', E = '255,220,185', b = 0.03 * Math.sin(t * 0.9 + ph);
    K.glow([0, 0], 1.9, '255,110,60', 0.11);
    const leg = (s, i) => {
      const z = t * 0.9 + i * 1.5 + (s > 0 ? 1 : 0), lift = 0.09 * Math.max(0, Math.sin(z)), sw = 0.08 * Math.cos(z), a = [0.95, 0.62, 0.25, -0.15][i], L = [1.0, 1.1, 1.08, 0.95][i];
      const h = [s * 0.36, -0.1 + i * 0.09 + b], k1 = [h[0] + s * 0.62 * L, h[1] - 0.62 * a - 0.32 + b], k2 = [k1[0] + s * (0.5 * L + sw), k1[1] + 0.3 + 0.18 * i - lift], f = [k2[0] + s * (0.16 - 0.1 * i + sw), 1.12 + 0.08 * i - lift * 2];
      K.leg([h, [h[0] + s * 0.13, h[1] - 0.05], k1, k2, f], 0.055, 0.014, { c: C, edge: E, a: 0.42 - i * 0.03, spines: 5 });
      // white bands, as on the living animal
      for (const [p, q] of [[h, k1], [k1, k2], [k2, f]]) for (const m of [0.3, 0.55, 0.8]) K.glow([lerp(p[0], q[0], m), lerp(p[1], q[1], m)], 0.07, '255,240,220', 0.22);
      if (i === 1) K.tag(s < 0 ? 'MERUS' : 'WALKING-LEG', [lerp(h[0], k1[0], 0.7), lerp(h[1], k1[1], 0.7)]); if (i === 0 && s > 0) K.tag('DACTYL', f);
    };
    for (let i = 3; i >= 0; i--) for (const s of [-1, 1]) leg(s, i);
    // claw arms, reaching forward and flexing
    for (const s of [-1, 1]) {
      const m = 0.1 * Math.sin(t * 1.1 + s), h = [s * 0.24, 0.16 + b], e = [s * (0.62 + m * 0.5), 0.5], w = [s * (0.4 - m), 0.98];
      K.leg([h, [s * 0.34, 0.2], e, w], 0.06, 0.04, { c: C, edge: E, a: 0.5, spines: 6 });
      const f = K.frame(w[0], w[1], Math.PI / 2 + s * 0.25, 0.34), g = 0.09 + 0.07 * Math.sin(t * 1.7 + s);
      K.shape(f([[0, -0.1], [0.35, -0.16], [0.95, -0.02 - g], [0.5, 0], [0, 0.02]]), { c: C, edge: E, fill: 0.5, ea: 0.9 }); K.shape(f([[0.02, 0.0], [0.42, 0.03], [0.9, 0.05 + g], [0.4, 0.17], [0, 0.1]]), { c: C, edge: E, fill: 0.5, ea: 0.9 });
      K.teeth(f([[0.45, -0.01], [0.92, -0.03 - g]]), 6, 0.018, 1); if (s < 0) K.tag('CLAW', f([0.5, 0]));
    }
    // shell: heart-shaped, covered in thorns and lumps
    const sh = K.frame(0, b, 0, 1), car = sh([[-0.06, 0.4], [-0.2, 0.28], [-0.36, 0.1], [-0.45, -0.16], [-0.34, -0.42], [0, -0.52], [0.34, -0.42], [0.45, -0.16], [0.36, 0.1], [0.2, 0.28], [0.06, 0.4], [0, 0.33]]);
    K.shape(car, { c: C, c2: '255,90,60', fill: 0.55, fill2: 0.35, edge: E, ea: 0.95, bloom: 0.16, skin: { seed: 91, hue: 20, span: 25, speck: 120, motes: 8 } });
    K.inside(car, () => { K.lines([sh([[-0.42, -0.1], [-0.18, 0.0], [0, 0.08], [0.18, 0.0], [0.42, -0.1]]), sh([[-0.1, -0.48], [-0.14, -0.2], [-0.1, 0.05]]), sh([[0.1, -0.48], [0.14, -0.2], [0.1, 0.05]]), sh([[-0.32, 0.12], [-0.12, 0.17], [0, 0.26], [0.12, 0.17], [0.32, 0.12]])], 1.1, E, 0.5); });
    for (let i = 0; i < 34; i++) { const a = i * 2.4, d = Math.sqrt(i / 34) * 0.36, p = sh([Math.cos(a) * d, -0.08 + Math.sin(a) * d]); K.shape(K.ring(p[0], p[1], 0.026, 0.021, 9), { c: '255,200,160', fill: 0.35, ea: 0.6, bloom: 0, w: 0.7 }); K.dot([p[0] - 0.006, p[1] - 0.008], 0.8, '255,255,245', 0.8); }
    K.teeth([...car.slice(1, 7)], 16, 0.05, 1, { c: E, a: 0.7 }); K.teeth([...car.slice(6, 11)], 16, 0.05, 1, { c: E, a: 0.7 });
    for (const s of [-1, 1]) { const e = sh([s * 0.13, 0.36]); K.line([sh([s * 0.1, 0.27]), e], 2.4, C, 0.8); K.eye(e, 0.04, { c: '190,235,255' }); K.lines([sh([[s * 0.04, 0.38], [s * 0.1, 0.52], [s * 0.05, 0.58]])], 1.6, E, 0.7); K.strand(sh([s * 0.17, 0.32]), Math.PI / 2 - s * 0.7, 0.34, { amp: 0.4, ph: s, w0: 0.006, w1: 0.001, c: E }); }
    K.tag('CARAPACE', sh([0.2, -0.25])); K.tag('EYE', sh([-0.13, 0.36])); K.tag('ROSTRUM', sh([0.05, 0.56]));
    K.motes(24, [-1.7, -1.1, 1.7, 1.3], '255,200,170', { seed: 15 });
  }));
})(typeof window !== 'undefined' ? window.Specimen : null);
