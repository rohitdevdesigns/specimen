/*! Specimen creature: sea-pen. Part of Specimen (https://github.com/rohitdevdesigns/specimen), MIT License, Copyright (c) 2026 Rohit Kumar. Loaded by specimen-scan.js. */
(function (S) {
  if (!S) return;
  // Sea pen: a quill of polyp-lined leaves rooted in the sediment, with light rippling up it
  S.define('sea-pen', ({ creature, TAU, lerp, clamp01, frac, hash }) => creature('PENNATULOIDEA', [-1.35, -1.85, 1.3, 1.6], (K, t, ph) => {
    const C = '255,165,120', G = '140,255,220', lean = 0.12 * Math.sin(t * 0.6 + ph);
    K.glow([0, -0.4], 1.6, '255,130,90', 0.11);
    const shaft = K.curve([[0, 1.25], [0.02, 0.7], [-0.03 + lean * 0.2, 0.1], [0.06 + lean * 0.6, -0.7], [0.16 + lean * 1.3, -1.6]], 60);
    const S = K.tube(shaft, (k) => 0.085 * (1 - k * 0.8) + (k < 0.2 ? 0.05 * Math.sin((k / 0.2) * Math.PI) : 0));
    const wave = (k) => Math.max(0, Math.sin(k * 11 - t * 2.6)) ** 4;
    const leaf = (i, s, back) => {
      const k = 0.24 + i * 0.0245, b = S.at(k, 0), L = 0.74 * Math.sin(Math.PI * clamp01((k - 0.17) / 0.86)) ** 0.75 * (back ? 0.85 : 1), h = S.dir(k) + s * (1.15 - k * 0.35) + 0.05 * Math.sin(t * 1.1 + i * 0.4), w = wave(k), f = K.frame(b[0], b[1], h, L, L * s);
      const lf = f([[0, 0.05], [0.3, 0.13], [0.7, 0.07], [1, -0.12], [0.75, -0.13], [0.35, -0.07], [0, -0.03]]);
      K.shape(lf, { c: C, c2: '255,120,170', side: 1, fill: (back ? 0.05 : 0.09) + 0.1 * w, ea: back ? 0.12 : 0.3, edge: C, w: 0.8, bloom: 0 });
      if (back) return;
      K.lines([0.14, 0.27, 0.4, 0.53, 0.66, 0.79].map((x) => f([[x, -0.05 - x * 0.05], [x + 0.05, 0.1 - x * 0.12]])), 0.5, '255,180,140', 0.22);
      // a row of feeding polyps along the free edge, each with its own ring of arms
      for (let j = 0; j < 9; j++) {
        const x = 0.16 + j * 0.1, e = f([x, 0.13 - Math.max(0, x - 0.4) * 0.36]), hh = h + s * 1.0;
        K.lines([-0.7, -0.35, 0, 0.35, 0.7].map((d) => [e, [e[0] + Math.cos(hh + d) * 0.045, e[1] + Math.sin(hh + d) * 0.045]]), 0.5, '255,195,150', 0.2 + 0.35 * w);
        K.dot(e, 0.8 + w, G, 0.15 + 0.7 * w);
      }
      if (w > 0.4) K.glow(f([0.55, 0]), 0.22, G, 0.3 * w);
      if (i === 12) K.tag(s > 0 ? 'POLYP-LEAF' : 'AUTOZOOID', f([0.8, 0.02]));
    };
    // sediment with ripples
    K.shape([[-1.2, 1.42], [-0.8, 1.2], [-0.25, 1.1], [0.25, 1.1], [0.85, 1.2], [1.2, 1.42], [0, 1.52]], { c: '120,140,180', fill: 0.16, ea: 0.3, skin: { seed: 73, hue: 215, speck: 160, motes: 0, twinkle: 1, angle: 1.5 } });
    K.lines([0, 1, 2, 3].map((i) => [[-0.9 + i * 0.1, 1.26 + i * 0.05], [-0.3, 1.18 + i * 0.06], [0.3, 1.19 + i * 0.06], [0.95 - i * 0.1, 1.27 + i * 0.05]]), 0.6, '170,190,225', 0.25);
    for (let i = 29; i >= 0; i--) for (const s of [-1, 1]) leaf(i + 0.5, s, true);
    K.shape(S.out, { sharp: true, c: '255,205,165', fill: 0.5, ea: 0.9, skin: { seed: 74, hue: 25, speck: 40, motes: 4 } });
    K.form(S, '255,240,220', 0.35, { n: 44, bow: 0.006 });
    for (let i = 0; i < 30; i++) for (const s of [-1, 1]) leaf(i, s, false);
    for (let i = 0; i < 26; i++) { const k = 0.05 + i * 0.036; K.dot(S.at(k, 0), 1.1 + 1.4 * wave(k), G, 0.3 + 0.7 * wave(k)); }
    K.tag('RACHIS', S.at(0.55, 0)); K.tag('PEDUNCLE', S.at(0.1, 0)); K.tag('BIOLUMINESCENT-WAVE', S.at(frac(t * 0.236) * 0.6 + 0.3, 0)); K.tag('SEDIMENT', [0.6, 1.25]);
    K.motes(24, [-1.2, -1.7, 1.2, 1.2], C, { seed: 8 });
  }));
})(typeof window !== 'undefined' ? window.Specimen : null);
