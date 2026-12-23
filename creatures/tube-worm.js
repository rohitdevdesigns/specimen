/*! Specimen creature: tube-worm. Part of Specimen (https://github.com/rohitdevdesigns/specimen), MIT License, Copyright (c) 2026 Rohit Kumar. Loaded by specimen-scan.js. */
(function (S) {
  if (!S) return;
  // Giant tube worms: white tubes with blood-red plumes, crowded round a smoking hydrothermal vent
  S.define('tube-worm', ({ creature, TAU, lerp, clamp01, frac, hash }) => creature('RIFTIA PACHYPTILA', [-1.45, -1.6, 1.5, 1.45], (K, t, ph) => {
    const R = '255,60,60', P = '255,170,160', W = '225,235,255', Yl = '255,190,90';
    K.glow([0, -0.4], 1.8, '255,70,60', 0.12);
    // vent chimney and its shimmering smoke
    for (let i = 0; i < 26; i++) { const k = frac(i / 26 + t * 0.05), x = 0.82 + 0.16 * Math.sin(k * 7 + i + t * 0.6) * (0.3 + k); K.glow([x + 0.15 * k, 0.15 - k * 1.8], 0.14 + 0.3 * k, i % 3 ? '130,150,190' : Yl, 0.17 * Math.sin(Math.PI * k)); }
    const ch = [[0.5, 1.3], [0.56, 0.8], [0.68, 0.45], [0.7, 0.16], [0.82, 0.12], [0.95, 0.18], [0.98, 0.5], [1.12, 0.85], [1.2, 1.3]]; K.shape(ch, { c: '150,150,190', fill: 0.28, ea: 0.6, skin: { seed: 101, hue: 260, speck: 170, motes: 2, angle: 1.4 } }); K.lines(Array.from({ length: 9 }, (_, i) => [[0.6 - i * 0.008, 0.3 + i * 0.11], [0.8, 0.34 + i * 0.11 + 0.03 * Math.sin(i * 3)], [1.0 + i * 0.018, 0.28 + i * 0.11]]), 0.7, W, 0.25); K.glow([0.83, 0.15], 0.24, Yl, 0.7); K.tag('BLACK-SMOKER', [0.83, 0.2]);
    const worm = (x, h, w, i, z) => {
      const sway = 0.05 * Math.sin(t * 0.7 + i * 1.7), tuck = clamp01(Math.sin(t * 0.35 + i * 2.1) * 6 - 4.6), T = K.tube(K.curve([[x * 0.75, 1.3], [x * 0.85 + 0.03 * Math.sin(i * 4), 0.7], [x, 0.15 - h * 0.4], [x + sway * 0.6, -h]], 30), (k) => w * (0.8 + 0.2 * k), { c: W, side: 1, fill: 0.16 + 0.14 * z, edge: W, ea: 0.35 + 0.4 * z, bloom: z * 0.06, skin: z > 0.7 ? { seed: 102 + i, hue: 220, speck: 50, motes: 2, twinkle: 1 } : null });
      K.form(T, W, 0.18 + 0.12 * z, { n: 22, bow: 0.012, long: [-0.5, 0.2, 0.6] }); for (const k of [0.2, 0.42, 0.63, 0.82]) K.line([-1.08, -0.5, 0, 0.5, 1.08].map((s) => T.at(k + 0.02 * (1 - s * s), s)), 1.7, W, 0.5 * z);
      const tp = [x + sway * 0.6, -h], f = K.frame(tp[0], tp[1], sway * 2, 1), g = 1 - tuck * 0.75;
      // collar, then the plume: hundreds of stacked gill filaments with haemoglobin pulsing through
      K.shape(f([[-w * 0.8, 0.02], [-w * 1.15, -0.09], [0, -0.13], [w * 1.15, -0.09], [w * 0.8, 0.02]]), { c: R, fill: 0.6, edge: P, ea: 0.8 });
      const H = 0.62 * g * (0.7 + w * 2.2), pw = (k) => w * 2.0 * Math.sin(Math.PI * (0.13 + 0.8 * k)) ** 0.8, out = [...Array.from({ length: 16 }, (_, j) => f([-pw(j / 15), -0.1 - (j / 15) * H])), ...Array.from({ length: 16 }, (_, j) => f([pw(1 - j / 15), -0.1 - (1 - j / 15) * H]))];
      K.shape(out, { c: R, c2: '255,40,80', fill: 0.42 * z + 0.12, edge: P, ea: 0.4 + 0.45 * z, bloom: 0.12 * z });
      K.lines(Array.from({ length: 24 }, (_, j) => { const k = (j + 0.5) / 24, y = -0.1 - k * H, q = pw(k); return [f([-q, y - 0.05]), f([-q * 0.5, y + 0.005]), f([0, y + 0.02]), f([q * 0.5, y + 0.005]), f([q, y - 0.05])]; }), 0.7, P, 0.28 + 0.25 * z); K.line([f([0, -0.08]), f([0, -0.1 - H])], 2, '255,215,200', 0.6 * z);
      K.lines(Array.from({ length: 22 }, (_, j) => { const k = j / 22, s = j % 2 ? 1 : -1, y = -0.1 - k * H, q = pw(k); return [f([s * q, y]), f([s * (q + 0.045), y - 0.05 - 0.02 * Math.sin(t * 2 + j)])]; }), 0.8, P, 0.5 * z); const pk = frac(t * 0.4 + i * 0.3); K.glow(f([0, -0.1 - pk * H]), 0.17, '255,130,110', 0.5 * Math.sin(Math.PI * pk) * z);
      if (i === 7) { K.tag('RED-PLUME', f([0, -0.1 - H * 0.6])); K.tag('CHITIN-TUBE', T.at(0.55, 0)); K.tag('VESTIMENTUM', f([0, -0.07])); } if (i === 5) K.tag('GILL-FILAMENT', f([pw(0.5), -0.1 - H * 0.5]));
    };
    [[-0.95, 0.12, 0.08, 0, 0.35], [-0.55, 0.62, 0.085, 1, 0.4], [0.02, 0.8, 0.09, 2, 0.4], [0.42, 0.4, 0.08, 3, 0.4], [-0.78, 0.3, 0.1, 4, 0.7], [0.27, 0.52, 0.11, 5, 0.8], [-1.08, -0.25, 0.09, 6, 0.85], [-0.3, 0.42, 0.125, 7, 1], [0.12, -0.02, 0.095, 8, 0.95], [-0.62, -0.18, 0.1, 9, 1]].forEach((a) => worm(...a));
    // mussels, bacterial mat and a small white crab at the base
    for (let i = 0; i < 15; i++) { const x = -1.15 + i * 0.15, f = K.frame(x, 1.24 + 0.05 * Math.sin(i * 5), -0.6 + 1.3 * hash(i, 3), 0.13); K.shape(f([[-1, 0], [-0.3, -0.45], [0.8, -0.35], [1, 0.1], [0, 0.4]]), { c: Yl, fill: 0.32, edge: '255,225,170', ea: 0.65, bloom: 0 }); K.lines([0.3, 0.6].map((m) => f([[-0.9, 0], [-0.2 * m, -0.4 * m], [0.85 * m, -0.05]])), 0.5, '255,235,200', 0.4); } K.tag('VENT-MUSSEL', [-0.4, 1.24]);
    K.motes(30, [-1.3, -1.6, 1.4, 1.3], Yl, { seed: 23, rise: 0.09 });
  }));
})(typeof window !== 'undefined' ? window.Specimen : null);
